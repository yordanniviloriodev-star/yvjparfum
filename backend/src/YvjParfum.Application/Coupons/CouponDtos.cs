using System.ComponentModel.DataAnnotations;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Coupons;

// Lo que ve el cliente en "Mi cuenta" y en el carrito.
public record CouponDto(
    int Id,
    string Code,
    string Description,
    CouponKind Kind,
    int DiscountPercent,
    bool FreeShipping,
    IReadOnlyList<int> PerfumeIds,
    DateTime? ExpiresAt);

// Lo que ve el administrador: además, de quién es y si ya se usó.
public record CouponAdminDto(
    int Id,
    string Code,
    string Description,
    CouponKind Kind,
    int DiscountPercent,
    bool FreeShipping,
    IReadOnlyList<int> PerfumeIds,
    DateTime? ExpiresAt,
    int CustomerId,
    string CustomerName,
    string? CustomerPhone,
    DateTime CreatedAt,
    DateTime? UsedAt,
    bool IsActive);

// El administrador regala cupones: a clientes elegidos (CustomerIds) o a todos (AllCustomers).
public record CreateCouponsRequest(
    [Required(ErrorMessage = "Escribe una descripción para el cupón.")]
    [StringLength(200, MinimumLength = 3, ErrorMessage = "La descripción debe tener entre 3 y 200 caracteres.")]
    string Description,

    [Range(0, 90, ErrorMessage = "El descuento debe estar entre 0 % y 90 %.")]
    int DiscountPercent,

    bool FreeShipping,

    // Vacía = el cupón aplica a todo el carrito.
    List<int>? PerfumeIds,

    List<int>? CustomerIds,

    bool AllCustomers,

    // Null = no vence.
    DateTime? ExpiresAt);

public record CreateCouponsResponse(int Created, IReadOnlyList<CouponAdminDto> Coupons);
