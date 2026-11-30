using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.StockAlerts;

public record StockAlertDto(
    int Id,
    int PerfumeId,
    string PerfumeName,
    string BrandName,
    Availability Availability,
    string PhoneNumber,
    DateTime CreatedAt,
    DateTime? NotifiedAt);
