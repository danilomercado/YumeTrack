using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace YumeTrack.Infrastructure.Services
{
    public record FeaturedCover(string? Url, bool IsSmall);

    // Elige un fondo nítido para un destacado. Las medidas que informa Kitsu no
    // sirven (son de ampliaciones), así que se lee la cabecera de la imagen original.
    public class FeaturedCoverResolver
    {
        private const int MinCoverWidth = 900;
        private const int MinPosterWidth = 1600;
        private const int HeaderBytes = 64 * 1024;
        private static readonly string[] RelatedRoles = ["prequel", "adaptation"];
        private static readonly TimeSpan CacheDuration = TimeSpan.FromHours(24);
        private static readonly TimeSpan DegradedCacheDuration = TimeSpan.FromMinutes(5);

        private readonly HttpClient _httpClient;
        private readonly IMemoryCache _cache;
        private readonly ILogger<FeaturedCoverResolver> _logger;

        // Tope de espera por título; los tests lo acortan.
        public TimeSpan TitleTimeout { get; init; } = TimeSpan.FromSeconds(5);

        public FeaturedCoverResolver(HttpClient httpClient, IMemoryCache cache, ILogger<FeaturedCoverResolver> logger)
        {
            _httpClient = httpClient;
            _cache = cache;
            _logger = logger;
        }

        // Lo que se va sabiendo, para degradar al mejor fondo si Kitsu falla a mitad.
        private sealed class Search
        {
            public string? SmallCover { get; set; }
            public bool Failed { get; set; }
        }

        public async Task<FeaturedCover> ResolveAsync(int kitsuId, string? ownCover, CancellationToken cancellationToken)
        {
            var cacheKey = $"kitsu:featured-cover:{kitsuId}";

            if (_cache.TryGetValue(cacheKey, out FeaturedCover? cached) && cached is not null)
                return cached;

            var search = new Search();
            FeaturedCover? sharp = null;

            using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeout.CancelAfter(TitleTimeout);

            try
            {
                sharp = await TryCoverAsync(ownCover, search, timeout.Token)
                    ?? await TryRelatedAsync(kitsuId, search, timeout.Token);
            }
            catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
            {
                search.Failed = true;
                _logger.LogWarning(ex, "No se pudo elegir el fondo del título {KitsuId}.", kitsuId);
            }

            var result = sharp ?? new FeaturedCover(search.SmallCover, IsSmall: true);

            _cache.Set(cacheKey, result, new MemoryCacheEntryOptions
            {
                Size = 1,
                AbsoluteExpirationRelativeToNow =
                    sharp is null && search.Failed ? DegradedCacheDuration : CacheDuration
            });

            return result;
        }

        private async Task<FeaturedCover?> TryCoverAsync(string? url, Search search, CancellationToken cancellationToken)
        {
            if (!TitleFields.IsKitsuImage(url))
                return null;

            search.SmallCover ??= url;

            return await ReadWidthAsync(url!, search, cancellationToken) >= MinCoverWidth
                ? new FeaturedCover(url, IsSmall: false)
                : null;
        }

        private async Task<FeaturedCover?> TryPosterAsync(string? url, Search search, CancellationToken cancellationToken)
        {
            if (!TitleFields.IsKitsuImage(url))
                return null;

            return await ReadWidthAsync(url!, search, cancellationToken) >= MinPosterWidth
                ? new FeaturedCover(url, IsSmall: false)
                : null;
        }

        // Temporada anterior u obra original del título.
        private async Task<FeaturedCover?> TryRelatedAsync(int kitsuId, Search search, CancellationToken cancellationToken)
        {
            using var response = await _httpClient.GetAsync(
                $"anime/{kitsuId}?include=mediaRelationships.destination", cancellationToken);
            response.EnsureSuccessStatusCode();

            using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken));

            foreach (var attributes in GetRelatedAttributes(document.RootElement))
            {
                var found = await TryCoverAsync(GetOriginal(attributes, "coverImage"), search, cancellationToken)
                    ?? await TryPosterAsync(GetOriginal(attributes, "posterImage"), search, cancellationToken);

                if (found is not null)
                    return found;
            }

            return null;
        }

        // Atributos de los relacionados, en el orden de RelatedRoles. Un anime y un
        // manga pueden compartir id: el destino se busca por tipo e id juntos.
        private static List<JsonElement> GetRelatedAttributes(JsonElement root)
        {
            if (!root.TryGetProperty("included", out var included))
                return [];

            var media = new Dictionary<(string?, string?), JsonElement>();
            var links = new List<(int Order, (string?, string?) Target)>();

            foreach (var item in included.EnumerateArray())
            {
                var type = item.GetProperty("type").GetString();
                var attributes = item.GetProperty("attributes");

                if (type != "mediaRelationships")
                {
                    media[(type, item.GetProperty("id").GetString())] = attributes;
                    continue;
                }

                var order = Array.IndexOf(RelatedRoles, attributes.GetProperty("role").GetString());

                if (order >= 0 &&
                    item.GetProperty("relationships").GetProperty("destination").TryGetProperty("data", out var target) &&
                    target.ValueKind == JsonValueKind.Object)
                {
                    links.Add((order, (target.GetProperty("type").GetString(), target.GetProperty("id").GetString())));
                }
            }

            return links
                .OrderBy(link => link.Order)
                .Where(link => media.ContainsKey(link.Target))
                .Select(link => media[link.Target])
                .ToList();
        }

        private static string? GetOriginal(JsonElement attributes, string propertyName) =>
            attributes.TryGetProperty(propertyName, out var image) && image.ValueKind == JsonValueKind.Object &&
            image.TryGetProperty("original", out var original)
                ? original.GetString()
                : null;

        // Ancho real de la imagen, leyendo como máximo los primeros 64 KB.
        private async Task<int?> ReadWidthAsync(string url, Search search, CancellationToken cancellationToken)
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, url);
            request.Headers.Range = new RangeHeaderValue(0, HeaderBytes - 1);

            using var response = await _httpClient.SendAsync(
                request, HttpCompletionOption.ResponseHeadersRead, cancellationToken);

            // Una imagen que ya no existe no sirve ni de respaldo, y no es una falla temporal.
            if (response.StatusCode is HttpStatusCode.NotFound or HttpStatusCode.Gone)
            {
                if (search.SmallCover == url)
                    search.SmallCover = null;

                return null;
            }

            if (!response.IsSuccessStatusCode)
            {
                search.Failed = true;
                return null;
            }

            await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken);

            var buffer = new byte[HeaderBytes];
            var read = await stream.ReadAtLeastAsync(buffer, buffer.Length, throwOnEndOfStream: false, cancellationToken);

            return ImageSizeReader.TryRead(buffer.AsSpan(0, read))?.Width;
        }
    }
}
