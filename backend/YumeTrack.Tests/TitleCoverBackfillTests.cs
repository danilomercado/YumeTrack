using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using YumeTrack.Application.DTOs.Kitsu;
using YumeTrack.Application.Interfaces;
using YumeTrack.Domain.Entities;
using YumeTrack.Infrastructure.Persistence;
using YumeTrack.Infrastructure.Services;

namespace YumeTrack.Tests;

public class TitleCoverBackfillTests
{
    private const string Cover = "https://media.kitsu.app/c.jpg";

    private static ServiceProvider Services(IKitsuService kitsu)
    {
        var name = Guid.NewGuid().ToString();
        return new ServiceCollection()
            .AddDbContext<AppDbContext>(options => options.UseInMemoryDatabase(name))
            .AddSingleton(kitsu)
            .BuildServiceProvider();
    }

    private static Title NewTitle(string externalId, string mediaType = "anime", string? cover = null, string source = "kitsu") =>
        new() { ExternalId = externalId, CanonicalTitle = externalId, MediaType = mediaType, CoverImageUrl = cover, Source = source };

    [Fact]
    public async Task CompletesPendingTitlesAndSkipsFailuresAndCompletedOnes()
    {
        var asked = new List<(string, string)>();
        var kitsu = new FakeKitsuService
        {
            Extras = (id, mediaType) =>
            {
                asked.Add((id, mediaType));
                return id switch
                {
                    "1" => throw new HttpRequestException("429"),
                    "2" => new TitleExtrasDto(Cover, "ビバップ"),
                    _ => new TitleExtrasDto(null, null)
                };
            }
        };
        using var services = Services(kitsu);
        var updatedAt = new DateTime(2020, 1, 1, 0, 0, 0, DateTimeKind.Utc);

        using (var scope = services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var pending = NewTitle("2", "manga");
            pending.UpdatedAt = updatedAt;
            db.Titles.AddRange(
                NewTitle("1"), pending, NewTitle("3"),
                NewTitle("4", cover: ""), NewTitle("5", cover: Cover), NewTitle("6", source: "otro"));
            await db.SaveChangesAsync();
        }

        var backfill = new TitleCoverBackfill(
            services.GetRequiredService<IServiceScopeFactory>(), NullLogger<TitleCoverBackfill>.Instance);
        await backfill.CompleteAsync(TimeSpan.Zero, CancellationToken.None);

        Assert.Equal([("1", "anime"), ("2", "manga"), ("3", "anime")], asked);

        using var check = services.CreateScope();
        var titles = await check.ServiceProvider.GetRequiredService<AppDbContext>()
            .Titles.OrderBy(t => t.ExternalId).ToListAsync();

        Assert.Equal([null, Cover, "", "", Cover, null], titles.Select(t => t.CoverImageUrl));
        Assert.Equal("ビバップ", titles[1].TitleJa);
        Assert.Equal(updatedAt, titles[1].UpdatedAt);
    }

    private static TitleCoverBackfill Backfill(ServiceProvider services) =>
        new(services.GetRequiredService<IServiceScopeFactory>(), NullLogger<TitleCoverBackfill>.Instance);

    [Fact]
    public async Task SignedUrl_LeavesTheCoverPendingAndStoresTheJapaneseTitle()
    {
        var kitsu = new FakeKitsuService
        {
            Extras = (_, _) => new TitleExtrasDto("https://s3.backblazeb2.com/c.jpg?X-Amz-Expires=900", "ビバップ")
        };
        using var services = Services(kitsu);
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Titles.Add(NewTitle("1"));
        await db.SaveChangesAsync();

        await Backfill(services).CompleteAsync(TimeSpan.Zero, CancellationToken.None);

        var title = await db.Titles.AsNoTracking().SingleAsync();
        Assert.Null(title.CoverImageUrl);
        Assert.Equal("ビバップ", title.TitleJa);
    }

    [Fact]
    public async Task DatabaseFailure_DoesNotEscapeTheBackgroundService()
    {
        using var services = new ServiceCollection()
            .AddScoped<AppDbContext>(_ => throw new InvalidOperationException("sin base"))
            .BuildServiceProvider();
        using var backfill = Backfill(services);

        await backfill.StartAsync(CancellationToken.None);
        await backfill.ExecuteTask!;

        Assert.True(backfill.ExecuteTask.IsCompletedSuccessfully);
    }

    [Fact]
    public void IsRegisteredOutsideTheTestingEnvironment()
    {
        var registered = false;
        using var factory = new ApiFactory();
        using var production = factory.WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Production");
            builder.ConfigureServices(services =>
            {
                var backfill = services.SingleOrDefault(d => d.ImplementationType == typeof(TitleCoverBackfill));
                registered = backfill?.ServiceType == typeof(IHostedService);

                // Se saca antes de arrancar: saldría a la red.
                if (backfill is not null)
                    services.Remove(backfill);
            });
        });

        _ = production.Services;

        Assert.True(registered);
    }

    [Fact]
    public void DoesNotRunInTheTestingEnvironment()
    {
        using var factory = new ApiFactory();

        Assert.DoesNotContain(factory.Services.GetServices<IHostedService>(), s => s is TitleCoverBackfill);
    }
}
