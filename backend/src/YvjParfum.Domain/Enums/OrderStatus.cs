namespace YvjParfum.Domain.Enums;

public enum OrderStatus
{
    // El cliente envió el pedido; falta confirmar que pagó. El inventario todavía NO baja.
    Pending = 1,

    // Confirmaste el pago: el inventario baja automáticamente.
    Paid = 2,

    // Se canceló. Si ya estaba pagado, las unidades vuelven al inventario.
    Cancelled = 3
}
