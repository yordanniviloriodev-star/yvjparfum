using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Coupons;

namespace YvjParfum.Api.Controllers;

// Cupones desde el panel: ver, regalar y anular.
[ApiController]
[Route("api/coupons")]
[Authorize(Roles = Roles.Admin)]
public class CouponsController(CouponService couponService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<CouponAdminDto>>> GetLatest() =>
        Ok(await couponService.GetLatestAsync());

    [HttpPost]
    public async Task<ActionResult<CreateCouponsResponse>> Create(CreateCouponsRequest request) =>
        Ok(await couponService.CreateAsync(request));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Deactivate(int id)
    {
        await couponService.DeactivateAsync(id);
        return NoContent();
    }
}
