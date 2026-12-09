using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Payments;

namespace YvjParfum.Api.Controllers;

// Panel: lista de pagos por confirmar (pedidos y anticipos de reservas). La usa el aviso del panel.
[ApiController]
[Route("api/pending-payments")]
[Authorize(Roles = Roles.Admin)]
public class PendingPaymentsController(PendingPaymentService pendingPayments) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<PendingPaymentDto>>> GetAll() =>
        Ok(await pendingPayments.GetAllAsync());
}
