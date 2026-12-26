using YumeTrack.Application.DTOs.Kitsu;
using YumeTrack.Application.DTOs.UserTitles;
using YumeTrack.Application.Interfaces;

namespace YumeTrack.Tests;

// Kitsu de mentira para los tests que dan de alta títulos.
internal sealed class FakeKitsuService : IKitsuService
{
    public KitsuAnimeDto? Detail { get; init; }

    public Func<string, string, TitleExtrasDto>? Extras { get; init; }

    public Task<TitleExtrasDto> GetTitleExtrasAsync(string id, string mediaType, CancellationToken cancellationToken = default) =>
        Task.FromResult(Extras!(id, mediaType));

    public Task<KitsuAnimeDto?> GetAnimeByIdAsync(string id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Detail);

    public Task<KitsuAnimeDto?> GetMangaByIdAsync(string id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Detail);

    public Task<List<TitleSearchResultDto>> SearchTitlesAsync(string query) => throw new NotSupportedException();
    public Task<List<TitleSearchResultDto>> GetTrendingAnimeAsync(int limit = 12, CancellationToken cancellationToken = default) => throw new NotSupportedException();
    public Task<List<TitleSearchResultDto>> GetTrendingMangaAsync(int limit = 12, CancellationToken cancellationToken = default) => throw new NotSupportedException();
    public Task<List<TitleSearchResultDto>> GetAnimeCatalogAsync(int limit = 20, int offset = 0, CancellationToken cancellationToken = default) => throw new NotSupportedException();
    public Task<List<TitleSearchResultDto>> GetMangaCatalogAsync(int limit = 20, int offset = 0, CancellationToken cancellationToken = default) => throw new NotSupportedException();
    public Task<List<TitleCharacterDto>> GetCharactersAsync(string id, string mediaType, CancellationToken cancellationToken = default) => throw new NotSupportedException();
}
