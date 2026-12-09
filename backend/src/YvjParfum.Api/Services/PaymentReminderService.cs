using YvjParfum.Application.Payments;

namespace YvjParfum.Api.Services;

// Trabajo en segundo plano: cada 30 minutos revisa si hay pagos sin confirmar desde hace más de 2 horas
// y te envía un correo (como máximo uno al día por cada pedido o reserva).
public class PaymentReminderService(IServiceScopeFactory scopes, ILogger<PaymentReminderService> logger) : BackgroundService
{
    private static readonly TimeSpan Interval = TimeSpan.FromMinutes(30);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Espera un minuto al arrancar, para no competir con las migraciones y la carga inicial.
        await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);

        using var timer = new PeriodicTimer(Interval);
        do
        {
            try
            {
                using var scope = scopes.CreateScope();
                var sent = await scope.ServiceProvider.GetRequiredService<PendingPaymentService>().SendRemindersAsync();

                if (sent > 0)
                    logger.LogInformation("Recordatorio de pagos enviado ({Count} pendientes)", sent);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogWarning(ex, "No se pudieron revisar los pagos pendientes");
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }
}
