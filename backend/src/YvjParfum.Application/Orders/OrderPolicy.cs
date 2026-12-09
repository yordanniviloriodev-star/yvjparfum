namespace YvjParfum.Application.Orders;

// Reglas de precio del pedido. Son las mismas de la web (web/src/lib/site.ts y lib/pricing.ts):
// si cambias una aquí, cámbiala también allá.
public static class OrderPolicy
{
    // Envío a cualquier parte del país.
    public const decimal ShippingCost = 300m;

    // Desde este monto (ya con descuento) el envío es gratis.
    public const decimal FreeShippingFrom = 10_000m;

    // Cargo por pagar con tarjeta vía PayPal (cubre las comisiones).
    public const decimal PayPalFee = 500m;

    public static readonly string[] PaymentMethods = ["transfer", "cash", "paypal"];

    public const int MaxPerItem = 10;
}
