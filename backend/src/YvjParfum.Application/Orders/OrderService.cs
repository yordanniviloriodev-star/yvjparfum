using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Coupons;
using YvjParfum.Application.Customers;
using YvjParfum.Application.Perfumes;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Orders;

// Pedidos del carrito.
// Regla de oro del inventario: un pedido NO toca el inventario al crearse;
// solo baja cuando confirmas el pago (Paid), y vuelve a subir si cancelas un pedido ya pagado.
public class OrderService(IOrderRepository orders, IPerfumeRepository perfumes, CouponService couponService)
{
    public async Task<OrderDto> CreateAsync(CreateOrderRequest request, int? customerId)
    {
        var paymentMethod = request.PaymentMethod.Trim().ToLowerInvariant();
        if (!OrderPolicy.PaymentMethods.Contains(paymentMethod))
            throw new BusinessRuleException("La forma de pago no es válida.");

        // Si el mismo perfume viene dos veces, se suman las cantidades.
        var wanted = request.Lines
            .GroupBy(l => l.PerfumeId)
            .Select(g => (PerfumeId: g.Key, Quantity: g.Sum(l => l.Quantity)))
            .ToList();

        var items = await perfumes.GetManyForUpdateAsync(wanted.Select(w => w.PerfumeId).ToList());

        var lines = new List<OrderLine>();
        foreach (var (perfumeId, quantity) in wanted)
        {
            var perfume = items.FirstOrDefault(p => p.Id == perfumeId);

            if (perfume is null || !perfume.IsActive)
                throw new BusinessRuleException("Uno de los perfumes del carrito ya no está en el catálogo. Quítalo e intenta otra vez.");

            if (perfume.Availability != Availability.Available || perfume.StockQuantity == 0)
                throw new BusinessRuleException($"{perfume.Name} está agotado. Puedes reservarlo desde su página.");

            if (perfume.StockQuantity is int stock && quantity > stock)
                throw new BusinessRuleException($"Solo quedan {stock} unidades de {perfume.Name}.");

            lines.Add(new OrderLine
            {
                PerfumeId = perfume.Id,
                Name = perfume.Name,
                BrandName = perfume.Brand.Name,
                SizeMl = perfume.SizeMl,
                UnitPrice = perfume.Price,
                Quantity = quantity
            });
        }

        // Cupón: solo clientes con sesión iniciada y solo si es suyo, está activo y no se ha usado.
        Coupon? coupon = null;
        if (!string.IsNullOrWhiteSpace(request.CouponCode))
        {
            if (customerId is null)
                throw new BusinessRuleException("Inicia sesión para usar tu cupón.");

            coupon = await couponService.GetUsableAsync(customerId.Value, request.CouponCode);
            coupon.UsedAt = DateTime.UtcNow; // se guarda junto con el pedido
        }

        // Mismo cálculo que la web (lib/pricing.ts).
        var subtotal = lines.Sum(l => l.UnitPrice * l.Quantity);
        var discount = coupon is null
            ? 0m
            : Math.Round(
                lines.Where(l => coupon.PerfumeIds.Count == 0 || coupon.PerfumeIds.Contains(l.PerfumeId))
                     .Sum(l => l.UnitPrice * l.Quantity * coupon.DiscountPercent / 100m),
                MidpointRounding.AwayFromZero);

        var afterDiscount = subtotal - discount;
        var freeShipping = afterDiscount >= OrderPolicy.FreeShippingFrom || coupon?.FreeShipping == true;
        var shipping = freeShipping ? 0m : OrderPolicy.ShippingCost;
        var fee = paymentMethod == "paypal" ? OrderPolicy.PayPalFee : 0m;

        var order = new Order
        {
            CustomerId = customerId,
            Name = request.Name.Trim(),
            Phone = PhoneNumber.Normalize(request.Phone),
            Address = request.Address.Trim(),
            PaymentMethod = paymentMethod,
            Comments = string.IsNullOrWhiteSpace(request.Comments) ? null : request.Comments.Trim(),
            CouponCode = coupon?.Code,
            Subtotal = subtotal,
            Discount = discount,
            Shipping = shipping,
            PaymentFee = fee,
            Total = afterDiscount + shipping + fee,
            Lines = lines
        };

        orders.Add(order);
        await orders.SaveChangesAsync();

        return ToDto(order);
    }

    public async Task<List<OrderDto>> GetForCustomerAsync(int customerId) =>
        (await orders.GetForCustomerAsync(customerId)).Select(ToDto).ToList();

    // ---------- Administrador ----------

    public async Task<List<OrderDto>> GetAllAsync(OrderStatus? status) =>
        (await orders.GetAllAsync(status)).Select(ToDto).ToList();

    public async Task<OrderDto> UpdateStatusAsync(int id, OrderStatus status)
    {
        var order = await orders.GetForUpdateAsync(id)
            ?? throw new NotFoundException("El pedido", id);

        var previous = order.Status;
        if (previous == status)
            return ToDto(order);

        if (previous == OrderStatus.Cancelled)
            throw new BusinessRuleException("Este pedido está cancelado.");

        if (previous == OrderStatus.Paid && status == OrderStatus.Pending)
            throw new BusinessRuleException("Un pedido pagado no puede volver a pendiente. Si hubo un error, cancélalo.");

        var items = await perfumes.GetManyForUpdateAsync(order.Lines.Select(l => l.PerfumeId).Distinct().ToList());

        if (status == OrderStatus.Paid)
        {
            // Pago confirmado: ahora sí bajan las unidades.
            order.PaidAt = DateTime.UtcNow;
            foreach (var line in order.Lines)
                StockMovement.Remove(items.FirstOrDefault(p => p.Id == line.PerfumeId), line.Quantity);
        }
        else if (status == OrderStatus.Cancelled)
        {
            // Si ya estaba pagado (devolución), las unidades vuelven al inventario.
            if (previous == OrderStatus.Paid)
                foreach (var line in order.Lines)
                    StockMovement.Return(items.FirstOrDefault(p => p.Id == line.PerfumeId), line.Quantity);

            // El cupón vuelve a la cuenta del cliente para que lo use en otra compra.
            if (order.CouponCode is not null && order.CustomerId is int customerId)
                await couponService.ReleaseAsync(customerId, order.CouponCode);
        }

        order.Status = status;
        await orders.SaveChangesAsync();

        return ToDto(order);
    }

    private static OrderDto ToDto(Order o) => new(
        o.Id, o.Name, o.Phone, o.Address, o.PaymentMethod, o.Comments, o.CouponCode,
        o.Subtotal, o.Discount, o.Shipping, o.PaymentFee, o.Total, o.Status, o.CreatedAt, o.PaidAt, o.CustomerId,
        o.Lines.Select(l => new OrderLineDto(l.PerfumeId, l.Name, l.BrandName, l.SizeMl, l.UnitPrice, l.Quantity)).ToList());
}
