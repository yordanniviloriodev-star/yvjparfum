using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Orders;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/orders")]
public class OrdersController(OrderService orderService) : ControllerBase
{
    // Público: el carrito lo llama al enviar el pedido. Si llega el token de un cliente, queda en su cuenta.
    [HttpPost]
    public async Task<ActionResult<OrderDto>> Create(CreateOrderRequest request)
    {
        int? customerId = User.IsInRole(Roles.Customer) && int.TryParse(User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value, out var id)
            ? id
            : null;

        return Ok(await orderService.CreateAsync(request, customerId));
    }

    // Panel: GET /api/orders?status=Pending
    [Authorize(Roles = Roles.Admin)]
    [HttpGet]
    public async Task<ActionResult<List<OrderDto>>> GetAll([FromQuery] OrderStatus? status) =>
        Ok(await orderService.GetAllAsync(status));

    // Panel: PUT /api/orders/5/status → { "status": "Paid" }  (aquí baja el inventario)
    [Authorize(Roles = Roles.Admin)]
    [HttpPut("{id:int}/status")]
    public async Task<ActionResult<OrderDto>> UpdateStatus(int id, UpdateOrderStatusRequest request) =>
        Ok(await orderService.UpdateStatusAsync(id, request.Status));
}
