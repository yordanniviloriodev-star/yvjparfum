using System.ComponentModel.DataAnnotations;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Orders;

public record CreateOrderLine(
    [Range(1, int.MaxValue, ErrorMessage = "Falta el perfume.")]
    int PerfumeId,

    [Range(1, OrderPolicy.MaxPerItem, ErrorMessage = "La cantidad debe estar entre 1 y 10.")]
    int Quantity);

public record CreateOrderRequest(
    [Required(ErrorMessage = "Escribe tu nombre.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 100 caracteres.")]
    string Name,

    [Required(ErrorMessage = "Escribe tu celular.")]
    [StringLength(20, ErrorMessage = "El número es demasiado largo.")]
    string Phone,

    [Required(ErrorMessage = "Escribe dónde entregamos el pedido.")]
    [StringLength(200, ErrorMessage = "La dirección no puede pasar de 200 caracteres.")]
    string Address,

    [Required(ErrorMessage = "Elige la forma de pago.")]
    string PaymentMethod,

    [StringLength(500, ErrorMessage = "Los comentarios no pueden pasar de 500 caracteres.")]
    string? Comments,

    // Cupón de la cuenta del cliente (solo con la sesión iniciada).
    string? CouponCode,

    [Required, MinLength(1, ErrorMessage = "El carrito está vacío.")]
    List<CreateOrderLine> Lines);

public record OrderLineDto(int PerfumeId, string Name, string BrandName, int? SizeMl, decimal UnitPrice, int Quantity);

public record OrderDto(
    int Id,
    string Name,
    string Phone,
    string Address,
    string PaymentMethod,
    string? Comments,
    string? CouponCode,
    decimal Subtotal,
    decimal Discount,
    decimal Shipping,
    decimal PaymentFee,
    decimal Total,
    OrderStatus Status,
    DateTime CreatedAt,
    DateTime? PaidAt,
    int? CustomerId,
    List<OrderLineDto> Lines);

public record UpdateOrderStatusRequest(
    [EnumDataType(typeof(OrderStatus), ErrorMessage = "El estado no es válido.")]
    OrderStatus Status);
