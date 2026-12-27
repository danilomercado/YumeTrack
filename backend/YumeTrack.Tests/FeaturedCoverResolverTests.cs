using System.Buffers.Binary;
using System.Net;
using System.Text;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Internal;
using Microsoft.Extensions.Logging.Abstractions;
using YumeTrack.Infrastructure.DependencyInjection;
using YumeTrack.Infrastructure.Services;

namespace YumeTrack.Tests;

public class FeaturedCoverResolverTests
{
    private const string Own = "https://media.kitsu.app/own.png";

    private sealed class FakeClock : ISystemClock
    {
        public DateTimeOffset UtcNow { get; set; } = DateTimeOffset.UtcNow;
    }

    private static byte[] Png(int width)
    {
        var bytes = new byte[24];
        new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 13 }.CopyTo(bytes, 0);
        "IHDR"u8.CopyTo(bytes.AsSpan(12));
        BinaryPrimitives.WriteInt32BigEndian(bytes.AsSpan(16), width);
        BinaryPrimitives.WriteInt32BigEndian(bytes.AsSpan(20), 400);
        return bytes;
    }

    internal static HttpResponseMessage Image(int width) =>
        new(HttpStatusCode.PartialContent) { Content = new ByteArrayContent(Png(width)) };

    // Responde las relaciones con `included` y cada imagen con el ancho indicado (404 si no está).
    private static FakeHttpHandler Kitsu(Dictionary<string, int> widths, string included = "", List<string>? urls = null) =>
        new(request =>
        {
            var url = request.RequestUri!.ToString();
            urls?.Add(url);

            if (url.Contains("include=mediaRelationships.destination"))
                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent($$"""{"data":{},"included":[{{included}}]}""", Encoding.UTF8, "application/json")
                };

            return widths.TryGetValue(url, out var width) ? Image(width) : new HttpResponseMessage(HttpStatusCode.NotFound);
        });

    private static string Link(string role, string type, int id) =>
        $$"""{"type":"mediaRelationships","id":"9{{id}}","attributes":{"role":"{{role}}"},"relationships":{"destination":{"data":{"type":"{{type}}","id":"{{id}}" } } } }""";

    private static string Media(string type, int id, string? cover, string? poster)
    {
        static string Json(string? url) => url is null ? "null" : $$"""{"original":"{{url}}"}""";
        return $$"""{"type":"{{type}}","id":"{{id}}","attributes":{"coverImage":{{Json(cover)}},"posterImage":{{Json(poster)}} } }""";
    }

    private static async Task<FeaturedCover> ResolveAsync(FakeHttpHandler handler, string? ownCover = Own)
    {
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
        return await Create(handler, cache).ResolveAsync(1, ownCover, CancellationToken.None);
    }

    private static FeaturedCoverResolver Create(FakeHttpHandler handler, IMemoryCache cache) =>
        new(new HttpClient(handler) { BaseAddress = new Uri("https://kitsu.test/api/edge/") },
            cache,
            NullLogger<FeaturedCoverResolver>.Instance);

    [Fact]
    public async Task OwnCoverWideEnough_IsUsedWithoutAskingForRelations()
    {
        var handler = Kitsu(new() { [Own] = 900 });

        var result = await ResolveAsync(handler);

        Assert.Equal(new FeaturedCover(Own, false), result);
        Assert.Equal(1, handler.Calls);
    }

    [Fact]
    public async Task Prequel_GoesBeforeAdaptationEvenWhenTheySharedTheId()
    {
        const string prequel = "https://media.kitsu.app/prequel.png";
        const string manga = "https://media.kitsu.app/manga.png";
        var included = string.Join(",",
            Link("adaptation", "manga", 5), Link("prequel", "anime", 5),
            Media("manga", 5, manga, null), Media("anime", 5, prequel, null));

        var result = await ResolveAsync(Kitsu(new() { [Own] = 600, [prequel] = 1200, [manga] = 1920 }, included));

        Assert.Equal(new FeaturedCover(prequel, false), result);
    }

    [Theory]
    [InlineData(1600, true)]
    [InlineData(1599, false)]
    public async Task RelatedPoster_IsUsedOnlyWhenWideEnough(int posterWidth, bool used)
    {
        const string poster = "https://media.kitsu.io/poster.png";
        var included = $"{Link("adaptation", "manga", 7)},{Media("manga", 7, null, poster)}";

        var result = await ResolveAsync(Kitsu(new() { [Own] = 600, [poster] = posterWidth }, included));

        Assert.Equal(used ? new FeaturedCover(poster, false) : new FeaturedCover(Own, true), result);
    }

    [Fact]
    public async Task SmallRelatedCover_IsUsedWhenThereIsNoOwnCover()
    {
        const string small = "https://media.kitsu.app/small.png";
        var included = $"{Link("prequel", "anime", 2)},{Media("anime", 2, small, null)}";

        var result = await ResolveAsync(Kitsu(new() { [small] = 634 }, included), ownCover: null);

        Assert.Equal(new FeaturedCover(small, true), result);
    }

    [Fact]
    public async Task NothingAvailable_ReturnsNoCover()
    {
        var included = $"{Link("side_story", "anime", 3)},{Media("anime", 3, "https://media.kitsu.app/no.png", null)}";
        var handler = Kitsu(new(), included);

        var result = await ResolveAsync(handler, ownCover: null);

        Assert.Equal(new FeaturedCover(null, true), result);
        Assert.Equal(1, handler.Calls);
    }

    [Theory]
    [InlineData("https://evil.test/cover.png")]
    [InlineData("http://media.kitsu.app/cover.png")]
    [InlineData("https://media.kitsu.app.evil.test/cover.png")]
    public async Task ForeignImages_AreNeverRequested(string url)
    {
        var urls = new List<string>();
        var included = $"{Link("prequel", "anime", 2)},{Media("anime", 2, url, url)}";

        var result = await ResolveAsync(Kitsu(new(), included, urls), ownCover: url);

        Assert.Equal(new FeaturedCover(null, true), result);
        Assert.DoesNotContain(url, urls);
    }

    [Fact]
    public async Task KitsuFailure_DegradesToTheOwnCoverAndIsNotCachedForLong()
    {
        var handler = new FakeHttpHandler(request => request.RequestUri!.Host == "media.kitsu.app"
            ? Image(600)
            : throw new HttpRequestException("caído"));
        var clock = new FakeClock();
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10, Clock = clock });
        var resolver = Create(handler, cache);

        var result = await resolver.ResolveAsync(1, Own, CancellationToken.None);
        clock.UtcNow = clock.UtcNow.AddMinutes(6);
        await resolver.ResolveAsync(1, Own, CancellationToken.None);

        Assert.Equal(new FeaturedCover(Own, true), result);
        Assert.Equal(4, handler.Calls);
    }

    [Fact]
    public async Task GoodResult_StaysCachedForHours()
    {
        var handler = Kitsu(new() { [Own] = 1920 });
        var clock = new FakeClock();
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10, Clock = clock });
        var resolver = Create(handler, cache);

        await resolver.ResolveAsync(1, Own, CancellationToken.None);
        clock.UtcNow = clock.UtcNow.AddHours(23);
        await resolver.ResolveAsync(1, Own, CancellationToken.None);

        Assert.Equal(1, handler.Calls);
    }

    [Theory]
    [InlineData(HttpStatusCode.NotFound)]
    [InlineData(HttpStatusCode.Gone)]
    public async Task MissingImage_IsNotSentAndIsNotATemporaryFailure(HttpStatusCode status)
    {
        var handler = new FakeHttpHandler(request => request.RequestUri!.Host == "media.kitsu.app"
            ? new HttpResponseMessage(status)
            : new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("""{"data":{}}""") });
        var clock = new FakeClock();
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10, Clock = clock });
        var resolver = Create(handler, cache);

        var result = await resolver.ResolveAsync(1, Own, CancellationToken.None);
        clock.UtcNow = clock.UtcNow.AddMinutes(6);
        await resolver.ResolveAsync(1, Own, CancellationToken.None);

        Assert.Equal(new FeaturedCover(null, true), result);
        Assert.Equal(2, handler.Calls);
    }

    [Fact]
    public async Task ImageServerError_KeepsTheCoverAsBackup()
    {
        var handler = new FakeHttpHandler(request => request.RequestUri!.Host == "media.kitsu.app"
            ? new HttpResponseMessage(HttpStatusCode.ServiceUnavailable)
            : new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("""{"data":{}}""") });
        var clock = new FakeClock();
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10, Clock = clock });
        var resolver = Create(handler, cache);

        var result = await resolver.ResolveAsync(1, Own, CancellationToken.None);
        clock.UtcNow = clock.UtcNow.AddMinutes(6);
        await resolver.ResolveAsync(1, Own, CancellationToken.None);

        Assert.Equal(new FeaturedCover(Own, true), result);
        Assert.Equal(4, handler.Calls);
    }

    [Fact]
    public async Task SharpCoverFoundAfterAFailure_StaysCachedForHours()
    {
        const string prequel = "https://media.kitsu.app/prequel.png";
        var included = $"{Link("prequel", "anime", 2)},{Media("anime", 2, prequel, null)}";
        var handler = new FakeHttpHandler(request => request.RequestUri!.ToString() switch
        {
            Own => new HttpResponseMessage(HttpStatusCode.ServiceUnavailable),
            prequel => Image(1920),
            _ => new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent($$"""{"included":[{{included}}]}""") }
        });
        var clock = new FakeClock();
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10, Clock = clock });
        var resolver = Create(handler, cache);

        var result = await resolver.ResolveAsync(1, Own, CancellationToken.None);
        clock.UtcNow = clock.UtcNow.AddHours(23);
        await resolver.ResolveAsync(1, Own, CancellationToken.None);

        Assert.Equal(new FeaturedCover(prequel, false), result);
        Assert.Equal(3, handler.Calls);
    }

    private sealed class HangingHandler : HttpMessageHandler
    {
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            await Task.Delay(Timeout.Infinite, cancellationToken);
            throw new InvalidOperationException("No debería llegar acá.");
        }
    }

    [Fact]
    public async Task SilentServer_TimesOutWithTheOwnCoverAsSmall()
    {
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });
        var resolver = new FeaturedCoverResolver(
            new HttpClient(new HangingHandler()) { BaseAddress = new Uri("https://kitsu.test/api/edge/") },
            cache,
            NullLogger<FeaturedCoverResolver>.Instance)
        {
            TitleTimeout = TimeSpan.FromMilliseconds(100)
        };

        var result = await resolver.ResolveAsync(1, Own, CancellationToken.None).WaitAsync(TimeSpan.FromSeconds(3));

        Assert.Equal(new FeaturedCover(Own, true), result);
    }

    // Imagen enorme de un servidor que ignora Range; cuenta lo que se llega a leer.
    private sealed class CountingStream : Stream
    {
        private const int Size = 4 * 1024 * 1024;

        public int BytesRead { get; private set; }

        public override int Read(byte[] buffer, int offset, int count)
        {
            var read = Math.Min(count, Size - BytesRead);
            BytesRead += read;
            return read;
        }

        public override bool CanRead => true;
        public override bool CanSeek => false;
        public override bool CanWrite => false;
        public override long Length => throw new NotSupportedException();
        public override long Position { get => BytesRead; set => throw new NotSupportedException(); }
        public override void Flush() { }
        public override long Seek(long offset, SeekOrigin origin) => throw new NotSupportedException();
        public override void SetLength(long value) => throw new NotSupportedException();
        public override void Write(byte[] buffer, int offset, int count) => throw new NotSupportedException();
    }

    [Fact]
    public async Task Images_AreAskedByRangeAndReadUpTo64KbEvenIfIgnored()
    {
        var stream = new CountingStream();
        string? range = null;
        var handler = new FakeHttpHandler(request =>
        {
            if (request.RequestUri!.Host != "media.kitsu.app")
                return new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent("""{"data":{}}""") };

            range = request.Headers.Range?.ToString();
            return new HttpResponseMessage(HttpStatusCode.OK) { Content = new StreamContent(stream) };
        });

        await ResolveAsync(handler);

        Assert.Equal("bytes=0-65535", range);
        Assert.Equal(64 * 1024, stream.BytesRead);
    }

    [Fact]
    public void RegisteredClient_DoesNotFollowRedirects()
    {
        using var services = new ServiceCollection()
            .AddLogging()
            .AddInfrastructure(TestHelpers.CreateConfig())
            .BuildServiceProvider();

        var handler = services.GetRequiredService<IHttpMessageHandlerFactory>()
            .CreateHandler(nameof(FeaturedCoverResolver));

        while (handler is DelegatingHandler delegating)
            handler = delegating.InnerHandler!;

        Assert.False(Assert.IsType<HttpClientHandler>(handler).AllowAutoRedirect);
    }

    [Fact]
    public async Task ClientCancellation_IsPropagated()
    {
        using var cancelled = new CancellationTokenSource();
        var handler = new FakeHttpHandler(_ =>
        {
            cancelled.Cancel();
            throw new OperationCanceledException(cancelled.Token);
        });
        using var cache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 10 });

        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => Create(handler, cache).ResolveAsync(1, Own, cancelled.Token));
        Assert.Equal(0, cache.Count);
    }

    [Fact]
    public void Reader_ReadsPngJpegAndWebp()
    {
        // APP0 antes del SOF2, como en una imagen real.
        byte[] jpeg = [0xFF, 0xD8, 0xFF, 0xE0, 0, 4, 0, 0, 0xFF, 0xC2, 0, 17, 8, 0x01, 0x90, 0x07, 0x80];
        byte[] webp = [.. "RIFF"u8, 0, 0, 0, 0, .. "WEBPVP8X"u8, 10, 0, 0, 0, 0, 0, 0, 0, 0x7F, 0x07, 0, 0x8F, 0x01, 0];

        Assert.Equal((1920, 400), ImageSizeReader.TryRead(Png(1920)));
        Assert.Equal((1920, 400), ImageSizeReader.TryRead(jpeg));
        Assert.Equal((1920, 400), ImageSizeReader.TryRead(webp));

        for (var length = 0; length < jpeg.Length; length++)
            Assert.Null(ImageSizeReader.TryRead(jpeg.AsSpan(0, length)));

        Assert.Null(ImageSizeReader.TryRead(Png(1920).AsSpan(0, 23)));
        Assert.Null(ImageSizeReader.TryRead(webp.AsSpan(0, 29)));
    }

    [Theory]
    [InlineData(new byte[] { 1, 2, 3, 4, 5, 6, 7, 8 })]
    [InlineData(new byte[] { 0xFF, 0xD8, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF })]
    [InlineData(new byte[] { 0xFF, 0xD8, 0xFF, 0xE0, 0, 0, 0, 0 })]
    [InlineData(new byte[] { 0xFF, 0xD8, 0xFF, 0xE0, 0xFF, 0xFF, 0, 0 })]
    [InlineData(new byte[] { 0xFF, 0xD8, 0, 0, 0, 0, 0, 0 })]
    public void Reader_ReturnsNullForGarbage(byte[] bytes)
    {
        Assert.Null(ImageSizeReader.TryRead(bytes));
    }
}
