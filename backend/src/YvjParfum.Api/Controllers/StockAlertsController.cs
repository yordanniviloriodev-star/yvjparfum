using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Auth;
using YvjParfum.Application.StockAlerts;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/stock-alerts")]
public class StockAlertsController(StockAlertService stockAlertService) : ControllerBase
{
    // Público: cualquier visitante puede pedir que le avisen.
    [HttpPost]
    public async Task<IActionResult> Subscribe(StockAlertRequest request)
    {
        await stockAlertService.SubscribeAsync(request);

        return Ok(new { message = "¡Listo! Te avisaremos por WhatsApp cuando esté disponible." });
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpGet]
    public async Task<ActionResult<List<StockAlertDto>>> GetAll([FromQuery] bool pendingOnly = true) =>
        Ok(await stockAlertService.GetAllAsync(pendingOnly));

    [Authorize(Roles = Roles.Admin)]
    [HttpPost("{id:int}/notified")]
    public async Task<IActionResult> MarkNotified(int id)
    {
        await stockAlertService.MarkNotifiedAsync(id);

        return NoContent();
    }
}
