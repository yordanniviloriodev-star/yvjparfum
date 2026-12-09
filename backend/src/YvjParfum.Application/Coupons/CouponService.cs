using System.Security.Cryptography;
using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Customers;
using YvjParfum.Application.Perfumes;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Coupons;

public class CouponService(ICouponRepository coupons, ICustomerRepository customers, IPerfumeRepository perfumes)
{
    public const int WelcomeDiscountPercent = 10;
    private const int WelcomeValidDays = 90;

    // Letras y números fáciles de leer (sin 0/O ni 1/I para que nadie se confunda al copiarlo).
    private const string CodeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    // Cupón de bienvenida del 10 %. Se agrega al cliente nuevo antes de guardarlo.
    public static Coupon CreateWelcome() => new()
    {
        Code = NewCode(),
        Kind = CouponKind.Welcome,
        DiscountPercent = WelcomeDiscountPercent,
        Description = $"Bienvenida: {WelcomeDiscountPercent} % de descuento en tu primera compra.",
        ExpiresAt = DateTime.UtcNow.AddDays(WelcomeValidDays)
    };

    // ---------- Cliente ----------

    public async Task<List<CouponDto>> GetMineAsync(int customerId) =>
        (await coupons.GetAvailableForCustomerAsync(customerId, DateTime.UtcNow)).Select(ToDto).ToList();

    // Comprueba que el cupón existe, es del cliente, está activo, no se ha usado y no ha vencido.
    public async Task<CouponDto> ValidateAsync(int customerId, string code) =>
        ToDto(await GetUsableAsync(customerId, code));

    // Marca el cupón como usado (la web lo llama al enviar el pedido por WhatsApp).
    public async Task RedeemAsync(int customerId, string code)
    {
        var coupon = await GetUsableAsync(customerId, code);

        coupon.UsedAt = DateTime.UtcNow;
        await coupons.SaveChangesAsync();
    }

    // Lo usa también OrderService al crear un pedido con cupón (mismo proyecto: "internal").
    internal async Task<Coupon> GetUsableAsync(int customerId, string code)
    {
        var coupon = await coupons.GetForCustomerAsync(customerId, code.Trim().ToUpperInvariant());

        if (coupon is null || !coupon.IsActive)
            throw new BusinessRuleException("Este cupón no existe o no está en tu cuenta.");

        if (coupon.UsedAt is not null)
            throw new BusinessRuleException("Este cupón ya fue usado.");

        if (coupon.ExpiresAt is not null && coupon.ExpiresAt <= DateTime.UtcNow)
            throw new BusinessRuleException("Este cupón ya venció.");

        return coupon;
    }

    // Devuelve el cupón a la cuenta (por ejemplo, si se cancela el pedido donde se usó).
    // No guarda: lo guarda quien lo llama, junto con sus propios cambios.
    internal async Task ReleaseAsync(int customerId, string code)
    {
        var coupon = await coupons.GetForCustomerAsync(customerId, code);
        if (coupon is not null)
            coupon.UsedAt = null;
    }

    // ---------- Administrador ----------

    public async Task<List<CouponAdminDto>> GetLatestAsync() =>
        (await coupons.GetLatestAsync(500)).Select(ToAdminDto).ToList();

    public async Task<CreateCouponsResponse> CreateAsync(CreateCouponsRequest request)
    {
        if (request.DiscountPercent == 0 && !request.FreeShipping)
            throw new BusinessRuleException("El cupón debe dar un descuento, envío gratis o ambos.");

        if (request.ExpiresAt is not null && request.ExpiresAt <= DateTime.UtcNow)
            throw new BusinessRuleException("La fecha de vencimiento debe ser en el futuro.");

        var perfumeIds = (request.PerfumeIds ?? []).Distinct().ToList();

        if (perfumeIds.Count > 0 && await perfumes.CountExistingAsync(perfumeIds) != perfumeIds.Count)
            throw new BusinessRuleException("Uno o más perfumes elegidos no existen.");

        var allIds = await customers.GetAllIdsAsync();
        var customerIds = request.AllCustomers
            ? allIds
            : (request.CustomerIds ?? []).Distinct().Where(allIds.Contains).ToList();

        if (customerIds.Count == 0)
            throw new BusinessRuleException("Elige al menos un cliente.");

        var created = customerIds.Select(customerId => new Coupon
        {
            Code = NewCode(),
            Kind = CouponKind.Gift,
            Description = request.Description.Trim(),
            DiscountPercent = request.DiscountPercent,
            FreeShipping = request.FreeShipping,
            PerfumeIds = perfumeIds,
            ExpiresAt = request.ExpiresAt,
            CustomerId = customerId
        }).ToList();

        coupons.AddRange(created);
        await coupons.SaveChangesAsync();

        var latest = await coupons.GetLatestAsync(created.Count);

        return new CreateCouponsResponse(created.Count, latest.Select(ToAdminDto).ToList());
    }

    // Anula el cupón (deja de servir, pero queda en el historial).
    public async Task DeactivateAsync(int id)
    {
        var coupon = await coupons.GetByIdAsync(id)
            ?? throw new NotFoundException("El cupón", id);

        coupon.IsActive = false;
        await coupons.SaveChangesAsync();
    }

    private static string NewCode() => "YVJ-" + RandomNumberGenerator.GetString(CodeAlphabet, 6);

    private static CouponDto ToDto(Coupon c) => new(
        c.Id, c.Code, c.Description, c.Kind, c.DiscountPercent, c.FreeShipping, c.PerfumeIds, c.ExpiresAt);

    private static CouponAdminDto ToAdminDto(Coupon c) => new(
        c.Id, c.Code, c.Description, c.Kind, c.DiscountPercent, c.FreeShipping, c.PerfumeIds, c.ExpiresAt,
        c.CustomerId, c.Customer.Name, c.Customer.Phone, c.CreatedAt, c.UsedAt, c.IsActive);
}
