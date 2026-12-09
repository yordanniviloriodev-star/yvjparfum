using System.Globalization;
using System.Text;
using YvjParfum.Application.Common.Interfaces;
using YvjParfum.Application.Orders;
using YvjParfum.Application.Reservations;

namespace YvjParfum.Application.Payments;

// Lleva la cuenta de los pagos que te faltan por confirmar y te los recuerda.
// Mientras no confirmes un pago, el inventario NO baja; por eso es importante no olvidarlos.
public class PendingPaymentService(IOrderRepository orders, IReservationRepository reservations, IAdminNotifier notifier)
{
    // A partir de cuánto tiempo se considera "olvidado".
    public static readonly TimeSpan RemindAfter = TimeSpan.FromHours(2);

    // Cada cuánto se repite el correo si sigue sin confirmarse.
    public static readonly TimeSpan RepeatEvery = TimeSpan.FromHours(24);

    private static readonly CultureInfo Dominican = CultureInfo.GetCultureInfo("es-DO");

    public async Task<List<PendingPaymentDto>> GetAllAsync()
    {
        var now = DateTime.UtcNow;
        var pendingOrders = await orders.GetPendingAsync();
        var pendingReservations = await reservations.GetPendingAsync();

        return pendingOrders
            .Select(o => new PendingPaymentDto(
                "order", o.Id, o.Name, o.Phone,
                string.Join(", ", o.Lines.Select(l => $"{l.Quantity} x {l.Name}")),
                o.Total, o.CreatedAt, now - o.CreatedAt >= RemindAfter))
            .Concat(pendingReservations.Select(r => new PendingPaymentDto(
                "reservation", r.Id, r.Name, r.Phone,
                $"Anticipo de {r.Perfume.Name}",
                r.Deposit, r.CreatedAt, now - r.CreatedAt >= RemindAfter)))
            .OrderBy(p => p.CreatedAt)
            .ToList();
    }

    // La llama el trabajo en segundo plano. Envía UN correo con todo lo pendiente que ya pasó de 2 horas
    // y no se ha recordado en las últimas 24. Devuelve cuántas cosas incluyó.
    public async Task<int> SendRemindersAsync()
    {
        var now = DateTime.UtcNow;
        bool Due(DateTime createdAt, DateTime? lastReminder) =>
            now - createdAt >= RemindAfter && (lastReminder is null || now - lastReminder >= RepeatEvery);

        var dueOrders = (await orders.GetPendingAsync()).Where(o => Due(o.CreatedAt, o.LastReminderAt)).ToList();
        var dueReservations = (await reservations.GetPendingAsync()).Where(r => Due(r.CreatedAt, r.LastReminderAt)).ToList();

        var count = dueOrders.Count + dueReservations.Count;
        if (count == 0)
            return 0;

        var body = new StringBuilder();
        body.AppendLine("Tienes pagos sin confirmar. El inventario solo baja cuando confirmas que el cliente pagó.");
        body.AppendLine("Si ya te pagaron, márcalo en el panel; si no van a pagar, cancélalo.");
        body.AppendLine();

        foreach (var o in dueOrders)
            body.AppendLine($"• Pedido #{o.Id} — {o.Name} ({o.Phone}) — {Money(o.Total)} — {Age(now - o.CreatedAt)}\n  " +
                            string.Join(", ", o.Lines.Select(l => $"{l.Quantity} x {l.Name}")));

        foreach (var r in dueReservations)
            body.AppendLine($"• Reserva #{r.Id} — {r.Name} ({r.Phone}) — anticipo {Money(r.Deposit)} de {r.Perfume.Name} — {Age(now - r.CreatedAt)}");

        var subject = count == 1
            ? "YVJPARFUM: 1 pago pendiente por confirmar"
            : $"YVJPARFUM: {count} pagos pendientes por confirmar";

        if (!await notifier.TrySendAsync(subject, body.ToString()))
            return 0;

        dueOrders.ForEach(o => o.LastReminderAt = now);
        dueReservations.ForEach(r => r.LastReminderAt = now);
        await orders.SaveChangesAsync(); // pedidos y reservas comparten la misma base: se guardan juntos

        return count;
    }

    private static string Money(decimal amount) => "RD$" + amount.ToString("N0", Dominican);

    private static string Age(TimeSpan age) => age.TotalHours < 24
        ? $"hace {(int)age.TotalHours} h"
        : $"hace {(int)age.TotalDays} días";
}
