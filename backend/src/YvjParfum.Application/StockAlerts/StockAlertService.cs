using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Perfumes;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.StockAlerts;

public class StockAlertService(
    IStockAlertRepository alerts,
    IPerfumeRepository perfumes,
    IRestockNotifier notifier)
{
    public async Task SubscribeAsync(StockAlertRequest request)
    {
        var perfume = await perfumes.GetDetailAsync(request.PerfumeId);

        if (perfume is null || !perfume.IsActive)
            throw new NotFoundException("El perfume", request.PerfumeId);

        if (perfume.Availability == Availability.Available)
            throw new BusinessRuleException("Este perfume ya está disponible. ¡Puedes pedirlo ahora mismo!");

        var phone = NormalizePhone(request.PhoneNumber);

        // Si ya pidió el aviso para este perfume, no se duplica.
        if (await alerts.PendingExistsAsync(perfume.Id, phone))
            return;

        alerts.Add(new StockAlert { PerfumeId = perfume.Id, PhoneNumber = phone });
        await alerts.SaveChangesAsync();
    }

    public async Task<List<StockAlertDto>> GetAllAsync(bool pendingOnly)
    {
        var list = await alerts.GetAllAsync(pendingOnly);

        return list.Select(a => new StockAlertDto(
            a.Id, a.PerfumeId, a.Perfume.Name, a.Perfume.Brand.Name, a.Perfume.Availability,
            a.PhoneNumber, a.CreatedAt, a.NotifiedAt)).ToList();
    }

    public async Task MarkNotifiedAsync(int id)
    {
        var alert = await alerts.GetByIdAsync(id)
            ?? throw new NotFoundException("El aviso", id);

        alert.NotifiedAt ??= DateTime.UtcNow;
        await alerts.SaveChangesAsync();
    }

    // Se llama cuando un perfume vuelve a estar disponible.
    public async Task NotifyRestockAsync(int perfumeId)
    {
        var pending = await alerts.GetPendingForPerfumeAsync(perfumeId);

        foreach (var alert in pending)
        {
            var message = BuildRestockMessage(alert.Perfume.Name);

            if (await notifier.TrySendAsync(alert.PhoneNumber, message))
                alert.NotifiedAt = DateTime.UtcNow;
        }

        await alerts.SaveChangesAsync();
    }

    public static string BuildRestockMessage(string perfumeName) =>
        $"¡Hola! Te escribimos de YVJPARFUM: {perfumeName} ya está disponible. Responde este mensaje y te lo apartamos.";

    // Deja solo los 10 dígitos: "+1 (829) 000-0000" -> "8290000000".
    private static string NormalizePhone(string phone)
    {
        var digits = new string(phone.Where(char.IsDigit).ToArray());

        return digits.Length == 11 && digits.StartsWith('1') ? digits[1..] : digits;
    }
}
