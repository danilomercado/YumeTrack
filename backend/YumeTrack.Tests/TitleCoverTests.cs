using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.DependencyInjection;
using YumeTrack.Application.DTOs.Kitsu;
using YumeTrack.Application.DTOs.UserTitles;
using YumeTrack.Domain.Entities;
using YumeTrack.Infrastructure.Persistence;
using YumeTrack.Infrastructure.Services;

namespace YumeTrack.Tests;

public class TitleCoverTests
{
    private const string Cover = "https://media.kitsu.app/cover.jpg";

    private static FakeKitsuService Kitsu(string? cover, string? titleJa) => new()
    {
        Detail = new KitsuAnimeDto { Id = 1, Title = "Bebop", MediaType = "anime", CoverImage = cover, TitleJa = titleJa }
    };

    public static TheoryData<string?, string?, string, string?> Altas => new()
    {
        { Cover, "ビバップ", Cover, "ビバップ" },
        { null, null, "", null },
        { "https://media.kitsu.app/" + new string('a', 1000), new string('あ', 301), "", new string('あ', 300) },
        { Cover, new string('あ', 299) + "𠮷", Cover, new string('あ', 299) }
    };

    [Theory]
    [MemberData(nameof(Altas))]
    public async Task NewTitles_StoreCoverAndJapaneseTitle(string? cover, string? titleJa, string storedCover, string? storedTitle)
    {
        using var listDb = TestHelpers.CreateDb();
        using var resolverDb = TestHelpers.CreateDb();

        await new UserTitleService(listDb, Kitsu(cover, titleJa)).AddAsync(1, new CreateUserTitleDto { KitsuId = 1 });
        await new TitleResolver(resolverDb, Kitsu(cover, titleJa)).GetOrCreateAsync(1, "anime");

        foreach (var title in new[] { Assert.Single(listDb.Titles), Assert.Single(resolverDb.Titles) })
        {
            Assert.Equal(storedCover, title.CoverImageUrl);
            Assert.Equal(storedTitle, title.TitleJa);
        }
    }

    [Fact]
    public async Task NewTitles_DoNotStoreSignedUrls()
    {
        const string signed = "https://kitsu-production-media.s3.us-west-002.backblazeb2.com/c.jpg?X-Amz-Expires=900";
        using var listDb = TestHelpers.CreateDb();
        using var resolverDb = TestHelpers.CreateDb();

        await new UserTitleService(listDb, Kitsu(signed, "ビバップ")).AddAsync(1, new CreateUserTitleDto { KitsuId = 1 });
        await new TitleResolver(resolverDb, Kitsu(signed, "ビバップ")).GetOrCreateAsync(1, "anime");

        foreach (var title in new[] { Assert.Single(listDb.Titles), Assert.Single(resolverDb.Titles) })
        {
            Assert.Null(title.CoverImageUrl);
            Assert.Equal("ビバップ", title.TitleJa);
        }
    }

    [Theory]
    [InlineData(Cover, Cover)]
    [InlineData("", null)]
    [InlineData(null, null)]
    public async Task Responses_SendTheCoverAndNeverAnEmptyString(string? stored, string? sent)
    {
        using var factory = new ApiFactory();
        var client = factory.CreateClient();
        var register = await client.PostAsJsonAsync("/api/auth/register", new { userName = "ana", email = "ana@mail.com", password = "secret123" });
        register.EnsureSuccessStatusCode();
        var token = (await register.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

        int reviewId;
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var ana = db.Users.Single();
            var beto = new User { UserName = "beto", NormalizedUserName = "beto", Email = "beto@mail.com", PasswordHash = "x" };
            var title = new Title { ExternalId = "7442", CanonicalTitle = "Shingeki", MediaType = "anime", CoverImageUrl = stored, TitleJa = "進撃の巨人" };
            var mine = new UserTitle { User = ana, Title = title, Notes = "Obra maestra", ReviewUpdatedAt = DateTime.UtcNow };
            db.AddRange(
                mine,
                new UserTitle { User = beto, Title = title, Notes = "Buena", ReviewUpdatedAt = DateTime.UtcNow },
                new UserFollow { Follower = ana, Following = beto },
                new UserList { User = ana, Token = "abc", Title = "Mis 5", Items = { new UserListItem { Title = title } } });
            await db.SaveChangesAsync();
            reviewId = mine.Id;
        }

        async Task<JsonElement> GetAsync(string url) => await client.GetFromJsonAsync<JsonElement>(url);

        var myList = (await GetAsync("/api/userTitles"))[0];
        var profile = (await GetAsync("/api/public/users/ana")).GetProperty("titles")[0];

        foreach (var item in new[] { myList, profile })
        {
            Assert.Equal("7442", item.GetProperty("externalId").GetString());
            Assert.Equal("進撃の巨人", item.GetProperty("titleJa").GetString());
        }

        JsonElement[] items =
        [
            myList,
            profile,
            (await GetAsync("/api/feed/global")).GetProperty("items")[0],
            (await GetAsync("/api/feed/following")).GetProperty("items")[0],
            (await GetAsync("/api/feed/title/7442"))[0],
            await GetAsync($"/api/feed/{reviewId}"),
            (await GetAsync("/api/lists/abc")).GetProperty("items")[0]
        ];

        Assert.All(items, item => Assert.Equal(sent, item.GetProperty("coverImageUrl").GetString()));
    }
}
