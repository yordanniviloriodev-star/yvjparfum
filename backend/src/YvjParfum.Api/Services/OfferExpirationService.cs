using YvjParfum.Application.Perfumes;

namespace YvjParfum.Api.Services;

// Trabajo en segundo plano: cada 15 minutos termina las ofertas cuya fecha de fin ya pasó,
// devolviendo esos perfumes a su precio original. Así no tienes que quitarlas a mano.
// Cada cuánto: BackgroundJobs:OfferCheckMinutes (15 por defecto; en Azure con la base gratis, 360).
public class OfferExpirationService(IServiceScopeFactory scopes, IConfiguration configuration, ILogger<OfferExpirationService> logger) : BackgroundService
{
    private TimeSpan Interval => TimeSpan.FromMinutes(Math.Max(1, configuration.GetValue("BackgroundJobs:OfferCheckMinutes", 15)));

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(Interval);

        do
        {
            try
            {
                // PerfumeService usa la base de datos, que vive por "scope": se crea uno en cada vuelta.
                using var scope = scopes.CreateScope();
                var expired = await scope.ServiceProvider.GetRequiredService<PerfumeService>().ExpireOffersAsync();

                if (expired > 0)
                    logger.LogInformation("Ofertas terminadas automáticamente: {Count}", expired);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogWarning(ex, "No se pudieron revisar las ofertas vencidas");
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }
}
