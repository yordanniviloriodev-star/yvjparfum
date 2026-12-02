using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using YvjParfum.Application.Auth;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Api.Auth;

public class JwtTokenGenerator(IOptions<JwtOptions> options) : ITokenGenerator
{
    public LoginResponse Generate(AdminUser user) =>
        Create(
            [
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim("role", Roles.Admin)
            ],
            DateTime.UtcNow.AddMinutes(options.Value.ExpirationMinutes));

    public LoginResponse GenerateForCustomer(Customer customer) =>
        Create(
            [
                new Claim(JwtRegisteredClaimNames.Sub, customer.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Name, customer.Name),
                new Claim("role", Roles.Customer)
            ],
            DateTime.UtcNow.AddDays(options.Value.CustomerExpirationDays));

    // El token lleva quién es (sub), su rol (role) y cuándo vence; va firmado con nuestra clave secreta.
    private LoginResponse Create(Claim[] claims, DateTime expiresAt)
    {
        var jwt = options.Value;
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key));

        var descriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Issuer = jwt.Issuer,
            Audience = jwt.Audience,
            Expires = expiresAt,
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        };

        var token = new JsonWebTokenHandler().CreateToken(descriptor);

        return new LoginResponse(token, expiresAt);
    }
}
