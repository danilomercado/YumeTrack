using System.Net;
using System.Text;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging.Abstractions;
using YumeTrack.Application.DTOs.Kitsu;
using YumeTrack.Application.DTOs.UserTitles;
using YumeTrack.Infrastructure.Services;

namespace YumeTrack.Tests;

public class KitsuServiceTests
{
    private const string KitsuList = """
        {"data":[{"id":"1","attributes":{"canonicalTitle":"Cowboy Bebop","status":"finished","episodeCount":26}}]}
        """;

    private static KitsuService CreateService(FakeHttpHandler handler, IMemoryCache cache, FakeHttpHandler? coverHandler = null)
    {
        var translation = new TranslationService(
            new HttpClient(handler), TestHelpers.CreateConfig(), TestHelpers.CreateDb(), NullLogger<TranslationService>.Instance);

        return new KitsuService(
            new HttpClient(handler) { BaseAddress = new Uri("https://kitsu.test/api/edge/") },
            translation,
            cache,
            new FeaturedCoverResolver(
                new HttpClient(coverHandler ?? new FakeHttpHandler(_ => Ok("""{"data":{}}""")))
                {
                    BaseAddress = new Uri("https://kitsu.test/api/edge/")
                },
                cache,
                NullLogger<FeaturedCoverResolver>.Instance));
    }

    private static HttpResponseMessage Ok(string body) =>
        new(HttpStatusCode.OK) { Content = new StringContent(body, Encoding.UTF8, "application/json") };

    [Fact]
    public async Task TrendingList_IsCachedBetweenCalls()
    {
        var handler = new FakeHttpHandler(_ => Ok(KitsuList));
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
        var service = CreateService(handler, cache);

        var first = await service.GetTrendingAnimeAsync(12);
        var second = await service.GetTrendingAnimeAsync(12);

        Assert.Single(first);
        Assert.Equal("Cowboy Bebop", second[0].Title);
        Assert.Equal("Finalizado", second[0].Status);
        // Temporada actual + relleno con lo que sigue al aire; la 2.ª vuelta sale del caché.
        Assert.Equal(2, handler.Calls);
    }

    [Fact]
    public async Task DifferentRequests_AreCachedSeparately()
    {
        var handler = new FakeHttpHandler(_ => Ok(KitsuList));
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
        var service = CreateService(handler, cache);

        await service.GetTrendingAnimeAsync(12);
        await service.GetTrendingMangaAsync(12);

        Assert.Equal(3, handler.Calls);
    }

    [Fact]
    public async Task TrendingAnime_AsksKitsuForTheCurrentSeasonAiring()
    {
        var urls = new List<string>();
        var handler = new FakeHttpHandler(request =>
        {
            urls.Add(Uri.UnescapeDataString(request.RequestUri!.ToString()));
            return Ok(KitsuList);
        });
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });

        await CreateService(handler, cache).GetTrendingAnimeAsync(12);

        var season = new[] { "winter", "spring", "summer", "fall" }[(DateTime.UtcNow.Month - 1) / 3];
        Assert.Contains($"filter[season]={season}", urls[0]);
        Assert.Contains($"filter[seasonYear]={DateTime.UtcNow.Year}", urls[0]);
        Assert.Contains("filter[status]=current", urls[0]);
    }

    private const string KitsuWithImages = """
        {"data":[{"id":"1","attributes":{"canonicalTitle":"Cowboy Bebop","synopsis":"Space","titles":{"en_jp":"Cowboy Bebop","ja_jp":"カウボーイビバップ"},
        "coverImage":{"original":"https://media.kitsu.app/cover.jpg","large":"https://media.kitsu.app/cover_large.jpg"},
        "posterImage":{"medium":"https://media.kitsu.app/poster.jpg","large":"https://media.kitsu.app/poster_large.jpg"}}}]}
        """;

    private const string KitsuWithoutImages = """
        {"data":[{"id":"1","attributes":{"canonicalTitle":"Sin fondo","titles":{"ja_jp":null,"en":"Sin fondo"},"coverImage":null,"posterImage":null}}]}
        """;

    private static async Task<T> WithServiceAsync<T>(string body, Func<KitsuService, Task<T>> action)
    {
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
        return await action(CreateService(new FakeHttpHandler(_ => Ok(body)), cache));
    }

    [Fact]
    public async Task List_ReadsCoverLargePosterAndJapaneseTitle()
    {
        var result = (await WithServiceAsync(KitsuWithImages, s => s.SearchTitlesAsync("bebop"))).Single();

        Assert.Equal("https://media.kitsu.app/cover.jpg", result.CoverImage);
        Assert.Equal("https://media.kitsu.app/poster_large.jpg", result.PosterImageLarge);
        Assert.Equal("カウボーイビバップ", result.TitleJa);
        Assert.Null(result.CoverIsSmall);
    }

    [Fact]
    public async Task List_ToleratesNullImagesAndNullJapaneseTitle()
    {
        var result = (await WithServiceAsync(KitsuWithoutImages, s => s.SearchTitlesAsync("x"))).Single();

        Assert.Equal("Sin fondo", result.Title);
        Assert.Null(result.CoverImage);
        Assert.Null(result.PosterImage);
        Assert.Null(result.PosterImageLarge);
        Assert.Null(result.TitleJa);
    }

    [Fact]
    public async Task Featured_KeepTheNewFieldsAfterTranslation()
    {
        var result = (await WithServiceAsync(KitsuWithImages, s => s.GetTrendingAnimeAsync(1))).Single();

        Assert.Equal("https://media.kitsu.app/cover.jpg", result.CoverImage);
        Assert.Equal("https://media.kitsu.app/poster_large.jpg", result.PosterImageLarge);
        Assert.Equal("カウボーイビバップ", result.TitleJa);
    }

    [Fact]
    public async Task Detail_ReturnsCoverJapaneseTitleStatusAndStartDate()
    {
        const string detail = """
            {"data":{"id":"1","attributes":{"canonicalTitle":"Cowboy Bebop","status":"finished","startDate":"1998-04-03",
            "titles":{"ja_jp":"カウボーイビバップ"},"coverImage":{"large":"https://media.kitsu.app/cover_large.jpg"},"posterImage":null}}}
            """;

        var result = await WithServiceAsync(detail, s => s.GetAnimeByIdAsync("1"));

        Assert.NotNull(result);
        Assert.Equal("https://media.kitsu.app/cover_large.jpg", result.CoverImage);
        Assert.Equal("カウボーイビバップ", result.TitleJa);
        Assert.Equal("Finalizado", result.Status);
        Assert.Equal("1998-04-03", result.StartDate);
    }

    [Fact]
    public async Task Featured_GetAMeasuredCoverAndTheOtherTitlesDoNot()
    {
        var items = string.Join(",", Enumerable.Range(1, 7).Select(id =>
            $$"""{"id":"{{id}}","attributes":{"canonicalTitle":"T{{id}}","coverImage":{"original":"https://media.kitsu.app/{{id}}.png" } } }"""));
        var handler = new FakeHttpHandler(_ => Ok($$"""{"data":[{{items}}]}"""));
        var coverHandler = new FakeHttpHandler(_ => FeaturedCoverResolverTests.Image(1920));
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 50 });
        var service = CreateService(handler, cache, coverHandler);

        var featured = await service.GetTrendingAnimeAsync(7);
        var searched = await service.SearchTitlesAsync("x");
        await service.GetTrendingAnimeAsync(7);

        Assert.All(featured.Take(6), t => Assert.False(t.CoverIsSmall));
        Assert.Equal("https://media.kitsu.app/1.png", featured[0].CoverImage);
        Assert.Null(featured[6].CoverIsSmall);
        Assert.All(searched, t => Assert.Null(t.CoverIsSmall));
        // Un pedido por cada uno de los 6; la segunda vuelta sale del caché.
        Assert.Equal(6, coverHandler.Calls);
    }

    [Fact]
    public async Task Featured_DoNotModifyTheCachedList()
    {
        var handler = new FakeHttpHandler(_ => Ok(KitsuWithImages));
        var coverHandler = new FakeHttpHandler(request => request.RequestUri!.Host == "media.kitsu.app"
            ? new HttpResponseMessage(HttpStatusCode.NotFound)
            : Ok("""{"data":{}}"""));
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });

        var featured = (await CreateService(handler, cache, coverHandler).GetTrendingAnimeAsync(1)).Single();

        var key = cache.Keys.OfType<string>().Single(k => k.StartsWith("kitsu:Anime:"));
        var cached = cache.Get<List<TitleSearchResultDto>>(key)!.Single();
        Assert.Null(featured.CoverImage);
        Assert.Equal("https://media.kitsu.app/cover.jpg", cached.CoverImage);
        Assert.Null(cached.CoverIsSmall);
    }

    [Theory]
    [InlineData("anime", "anime/1")]
    [InlineData("Manga", "manga/1")]
    public async Task Extras_ReadCoverAndJapaneseTitleWithoutTranslating(string mediaType, string path)
    {
        const string detail = """
            {"data":{"id":"1","attributes":{"synopsis":"Space","titles":{"ja_jp":"ビバップ"},"coverImage":{"original":"https://media.kitsu.app/c.jpg"}}}}
            """;
        var urls = new List<string>();
        var handler = new FakeHttpHandler(request =>
        {
            urls.Add(request.RequestUri!.ToString());
            return Ok(detail);
        });
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });

        var extras = await CreateService(handler, cache).GetTitleExtrasAsync("1", mediaType);

        Assert.Equal(new TitleExtrasDto("https://media.kitsu.app/c.jpg", "ビバップ"), extras);
        // Un solo pedido: nada de traducir la sinopsis.
        Assert.Equal($"https://kitsu.test/api/edge/{path}", Assert.Single(urls));
    }

    [Fact]
    public async Task Extras_OfAMissingTitle_AreEmpty()
    {
        var handler = new FakeHttpHandler(_ => new HttpResponseMessage(HttpStatusCode.NotFound));
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });

        var extras = await CreateService(handler, cache).GetTitleExtrasAsync("1", "anime");

        Assert.Equal(new TitleExtrasDto(null, null), extras);
    }

    [Theory]
    [InlineData(HttpStatusCode.TooManyRequests, "{}")]
    [InlineData(HttpStatusCode.ServiceUnavailable, "{}")]
    [InlineData(HttpStatusCode.OK, "<html>")]
    [InlineData(HttpStatusCode.OK, "{}")]
    public async Task Extras_ThrowOnTemporaryFailures(HttpStatusCode status, string body)
    {
        var handler = new FakeHttpHandler(_ => new HttpResponseMessage(status) { Content = new StringContent(body) });
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
        var service = CreateService(handler, cache);

        await Assert.ThrowsAnyAsync<Exception>(() => service.GetTitleExtrasAsync("1", "anime"));
    }

    [Fact]
    public async Task FailedResponses_AreNotCached()
    {
        var handler = new FakeHttpHandler(_ => new HttpResponseMessage(HttpStatusCode.ServiceUnavailable) { Content = new StringContent("{}") });
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
        var service = CreateService(handler, cache);

        await Assert.ThrowsAsync<Exception>(() => service.GetTrendingAnimeAsync(12));
        await Assert.ThrowsAsync<Exception>(() => service.GetTrendingAnimeAsync(12));

        Assert.Equal(2, handler.Calls);
    }
}
