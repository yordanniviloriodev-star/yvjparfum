using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Reservations;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/reservations")]
public class ReservationsController(ReservationService reservationService) : ControllerBase
{
    // Público. Si llega el token de un cliente, la reserva se guarda en su cuenta.
    [HttpPost]
    public async Task<ActionResult<ReservationDto>> Create(CreateReservationRequest request)
    {
        int? customerId = User.IsInRole(Roles.Customer) && int.TryParse(User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value, out var id)
            ? id
            : null;

        return Ok(await reservationService.CreateAsync(request, customerId));
    }

    // Panel: GET /api/reservations?status=Pending
    [Authorize(Roles = Roles.Admin)]
    [HttpGet]
    public async Task<ActionResult<List<ReservationDto>>> GetAll([FromQuery] ReservationStatus? status) =>
        Ok(await reservationService.GetAllAsync(status));

    // Panel: PUT /api/reservations/5/status → { "status": "DepositReceived" }
    [Authorize(Roles = Roles.Admin)]
    [HttpPut("{id:int}/status")]
    public async Task<ActionResult<ReservationDto>> UpdateStatus(int id, UpdateReservationStatusRequest request) =>
        Ok(await reservationService.UpdateStatusAsync(id, request.Status));
}
