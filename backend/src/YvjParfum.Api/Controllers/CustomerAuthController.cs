using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Customers;

namespace YvjParfum.Api.Controllers;

// Cuentas de clientes: crear cuenta y entrar. Son públicos (cualquiera puede registrarse).
[ApiController]
[Route("api/customers/auth")]
public class CustomerAuthController(CustomerAuthService authService) : ControllerBase
{
    [HttpPost("register")]
    public async Task<ActionResult<CustomerAuthResponse>> Register(CustomerRegisterRequest request) =>
        Ok(await authService.RegisterAsync(request));

    [HttpPost("login")]
    public async Task<ActionResult<CustomerAuthResponse>> Login(CustomerLoginRequest request) =>
        Ok(await authService.LoginAsync(request));

    [HttpPost("google")]
    public async Task<ActionResult<CustomerAuthResponse>> Google(GoogleLoginRequest request) =>
        Ok(await authService.LoginWithGoogleAsync(request));
}
