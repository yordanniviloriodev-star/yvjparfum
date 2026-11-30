using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Auth;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(AuthService authService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(LoginRequest request) =>
        Ok(await authService.LoginAsync(request));
}
