using YvjParfum.Domain.Common;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Domain.Entities;

// Pedido que el cliente envía desde el carrito. Queda guardado aunque la conversación siga por WhatsApp,
// para que el inventario solo baje cuando confirmes el pago.
public class Order : BaseEntity
{
    // Si la persona tenía la sesión iniciada, el pedido queda en su cuenta.
    public int? CustomerId { get; set; }
    public Customer? Customer { get; set; }

    public string Name { get; set; } = string.Empty;

    // Celular de 10 dígitos: 8292642947.
    public string Phone { get; set; } = string.Empty;

    // Dónde se entrega (ciudad, sector...).
    public string Address { get; set; } = string.Empty;

    // "transfer", "cash" o "paypal".
    public string PaymentMethod { get; set; } = string.Empty;

    public string? Comments { get; set; }

    public string? CouponCode { get; set; }

    // Los montos se calculan en el servidor con los precios del momento (no se confía en el navegador).
    public decimal Subtotal { get; set; }
    public decimal Discount { get; set; }
    public decimal Shipping { get; set; }
    public decimal PaymentFee { get; set; }
    public decimal Total { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    public DateTime? PaidAt { get; set; }

    // Último correo de recordatorio enviado al administrador (para no repetirlo cada rato).
    public DateTime? LastReminderAt { get; set; }

    public List<OrderLine> Lines { get; set; } = [];
}

// Una línea del pedido. Se copian nombre y precio para que el historial no cambie si editas el perfume.
public class OrderLine
{
    public int PerfumeId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string BrandName { get; set; } = string.Empty;
    public int? SizeMl { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
}
