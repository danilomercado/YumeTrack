using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using YumeTrack.Application.Interfaces;
using YumeTrack.Infrastructure.Persistence;

namespace YumeTrack.Infrastructure.Services
{
    // Al arrancar, completa de a uno el fondo y el título en japonés de los títulos ya guardados.
    public class TitleCoverBackfill : BackgroundService
    {
        private static readonly TimeSpan Pause = TimeSpan.FromSeconds(1);

        private readonly IServiceScopeFactory _scopes;
        private readonly ILogger<TitleCoverBackfill> _logger;

        public TitleCoverBackfill(IServiceScopeFactory scopes, ILogger<TitleCoverBackfill> logger)
        {
            _scopes = scopes;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            // Una excepción sin atrapar acá detendría la API entera.
            try
            {
                await CompleteAsync(Pause, stoppingToken);
            }
            catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
            {
                _logger.LogError(ex, "Se interrumpió el completado de fondos.");
            }
        }

        public async Task CompleteAsync(TimeSpan pause, CancellationToken cancellationToken)
        {
            var lastId = 0;

            // Se avanza por id: los que fallan quedan para el próximo arranque.
            while (await CompleteNextAsync(lastId, cancellationToken) is { } id)
            {
                lastId = id;
                await Task.Delay(pause, cancellationToken);
            }
        }

        private async Task<int?> CompleteNextAsync(int afterId, CancellationToken cancellationToken)
        {
            await using var scope = _scopes.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

            var title = await db.Titles
                .Where(t => t.Source == "kitsu" && t.CoverImageUrl == null && t.Id > afterId)
                .OrderBy(t => t.Id)
                .FirstOrDefaultAsync(cancellationToken);

            if (title is null)
                return null;

            try
            {
                var kitsu = scope.ServiceProvider.GetRequiredService<IKitsuService>();
                var extras = await kitsu.GetTitleExtrasAsync(title.ExternalId, title.MediaType, cancellationToken);

                title.CoverImageUrl = TitleFields.Cover(extras.CoverImage);
                title.TitleJa = TitleFields.Japanese(extras.TitleJa);
                await db.SaveChangesAsync(cancellationToken);
            }
            catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
            {
                _logger.LogWarning(ex, "No se pudo completar el título {TitleId}.", title.Id);
            }

            return title.Id;
        }
    }
}
