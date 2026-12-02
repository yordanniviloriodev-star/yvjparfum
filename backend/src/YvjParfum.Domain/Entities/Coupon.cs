using YvjParfum.Domain.Common;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Domain.Entities;

// Cupón personal: pertenece a un solo cliente y se usa una sola vez.
public class Coupon : BaseEntity
{
    // Código que ve el cliente, por ejemplo: YVJ-K7Q2MX.
    public string Code { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public CouponKind Kind { get; set; } = CouponKind.Gift;

    // Porcentaje de descuento (0 a 90). Puede ser 0 si el cupón solo regala el envío.
    public int DiscountPercent { get; set; }

    // Si es true, el pedido no paga envío.
    public bool FreeShipping { get; set; }

    // Perfumes en los que aplica. Lista vacía = aplica a todo el carrito.
    public List<int> PerfumeIds { get; set; } = [];

    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    // Null = no vence.
    public DateTime? ExpiresAt { get; set; }

    // Fecha en que se usó. Null = disponible.
    public DateTime? UsedAt { get; set; }

    // El administrador puede anular un cupón sin borrarlo.
    public bool IsActive { get; set; } = true;
}
