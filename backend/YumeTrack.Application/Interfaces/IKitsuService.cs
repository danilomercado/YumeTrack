using YumeTrack.Application.DTOs.Kitsu;
using YumeTrack.Application.DTOs.UserTitles;

namespace YumeTrack.Application.Interfaces
{
    public interface IKitsuService
    {
        Task<List<TitleSearchResultDto>> SearchTitlesAsync(string query);
        // Sin traducir nada. Si Kitsu no tiene el título (404) vuelve vacío; ante una falla temporal, lanza.
        Task<TitleExtrasDto> GetTitleExtrasAsync(string id, string mediaType, CancellationToken cancellationToken = default);
        Task<KitsuAnimeDto?> GetAnimeByIdAsync(string id, CancellationToken cancellationToken = default);
        Task<KitsuAnimeDto?> GetMangaByIdAsync(string id, CancellationToken cancellationToken = default);
        Task<List<TitleSearchResultDto>> GetTrendingAnimeAsync(int limit = 12, CancellationToken cancellationToken = default);
        Task<List<TitleSearchResultDto>> GetTrendingMangaAsync(int limit = 12, CancellationToken cancellationToken = default);
        Task<List<TitleSearchResultDto>> GetAnimeCatalogAsync(int limit = 20, int offset = 0, CancellationToken cancellationToken = default);
        Task<List<TitleCharacterDto>> GetCharactersAsync(string id, string mediaType, CancellationToken cancellationToken = default);
        Task<List<TitleSearchResultDto>> GetMangaCatalogAsync(int limit = 20, int offset = 0, CancellationToken cancellationToken = default);
    }
}