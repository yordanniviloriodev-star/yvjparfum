using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Coupons;
using YvjParfum.Application.Customers;
using YvjParfum.Application.Orders;
using YvjParfum.Application.Reservations;

namespace YvjParfum.Api.Controllers;

// "Mi cuenta": solo para clientes con sesión iniciada. Cada uno ve y cambia únicamente lo suyo,
// porque el id sale del token (no de la URL), así nadie puede pedir los datos de otro cliente.
[ApiController]
[Route("api/me")]
[Authorize(Roles = Roles.Customer)]
public class MeController(CustomerService customerService, CouponService couponService, ReservationService reservationService, OrderService orderService) : ControllerBase
{
    private int CustomerId => int.Parse(User.FindFirst(JwtRegisteredClaimNames.Sub)!.Value);

    [HttpGet]
    public async Task<ActionResult<MeDto>> Get() =>
        Ok(await customerService.GetMeAsync(CustomerId));

    [HttpPut("profile")]
    public async Task<ActionResult<CustomerDto>> UpdateProfile(UpdateProfileRequest request) =>
        Ok(await customerService.UpdateProfileAsync(CustomerId, request));

    [HttpPut("favorites")]
    public async Task<IActionResult> SaveFavorites(SaveFavoritesRequest request)
    {
        await customerService.SaveFavoritesAsync(CustomerId, request);
        return NoContent();
    }

    [HttpPut("cart")]
    public async Task<IActionResult> SaveCart(SaveCartRequest request)
    {
        await customerService.SaveCartAsync(CustomerId, request);
        return NoContent();
    }

    [HttpGet("reservations")]
    public async Task<ActionResult<List<ReservationDto>>> GetReservations() =>
        Ok(await reservationService.GetForCustomerAsync(CustomerId));

    [HttpGet("orders")]
    public async Task<ActionResult<List<OrderDto>>> GetOrders() =>
        Ok(await orderService.GetForCustomerAsync(CustomerId));

    [HttpGet("coupons")]
    public async Task<ActionResult<List<CouponDto>>> GetCoupons() =>
        Ok(await couponService.GetMineAsync(CustomerId));

    // Comprueba un cupón antes de aplicarlo en el carrito.
    [HttpGet("coupons/{code}")]
    public async Task<ActionResult<CouponDto>> ValidateCoupon(string code) =>
        Ok(await couponService.ValidateAsync(CustomerId, code));

    // Marca el cupón como usado al enviar el pedido.
    [HttpPost("coupons/{code}/redeem")]
    public async Task<IActionResult> RedeemCoupon(string code)
    {
        await couponService.RedeemAsync(CustomerId, code);
        return NoContent();
    }
}
