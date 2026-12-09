using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Reservations;

// Regla del anticipo para reservar un perfume.
//
// Tu costo es ~60–65 % del precio de venta (ganas 35–40 %).
//  - Disponible: el perfume ya es tuyo; el anticipo solo compensa tenerlo apartado.
//    30 % cubre casi la mitad de tu costo y casi toda tu ganancia si la persona no vuelve.
//  - Agotado o próximamente: lo compras para esa persona.
//    50 % cubre entre 77 % y 83 % de tu costo, así casi no arriesgas tu dinero.
// Siempre se redondea hacia ARRIBA a múltiplos de RD$100, con un mínimo de RD$500.
public static class ReservationPolicy
{
    public const int InStockPercent = 30;
    public const int ToOrderPercent = 50;
    public const decimal MinimumDeposit = 500m;
    public const decimal RoundTo = 100m;

    // Días para pagar el resto de un perfume disponible (desde que pagó el anticipo).
    public const int InStockHoldDays = 30;

    // Días para pagar el resto cuando llega un perfume agotado o próximo.
    public const int ToOrderPayDays = 7;

    public static ReservationQuoteDto Quote(decimal price, Availability availability)
    {
        var inStock = availability == Availability.Available;
        var percent = inStock ? InStockPercent : ToOrderPercent;

        var raw = price * percent / 100m;
        var rounded = Math.Ceiling(raw / RoundTo) * RoundTo;
        var deposit = Math.Min(price, Math.Max(MinimumDeposit, rounded));

        return new ReservationQuoteDto(
            price,
            percent,
            deposit,
            price - deposit,
            inStock,
            inStock ? InStockHoldDays : ToOrderPayDays);
    }
}

// Lo que ve el cliente: anticipo sugerido (mínimo), lo que le faltaría y el plazo.
public record ReservationQuoteDto(
    decimal Price,
    int DepositPercent,
    decimal MinimumDeposit,
    decimal Balance,
    bool InStock,
    int Days);
