using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Common.Models;
using YvjParfum.Application.Customers;

namespace YvjParfum.Api.Controllers;

// Lista de clientes para el panel (por ejemplo, para elegir a quién regalar un cupón).
[ApiController]
[Route("api/customers")]
[Authorize(Roles = Roles.Admin)]
public class CustomersController(CustomerService customerService) : ControllerBase
{
    // GET /api/customers?search=maria&page=1&pageSize=50
    [HttpGet]
    public async Task<ActionResult<PagedResult<CustomerAdminDto>>> Search(
        [FromQuery] string? search, [FromQuery] int page = 1, [FromQuery] int pageSize = 50) =>
        Ok(await customerService.SearchAsync(search, Math.Max(page, 1), Math.Clamp(pageSize, 1, 100)));
}
