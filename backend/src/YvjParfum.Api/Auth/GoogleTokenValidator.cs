using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;
using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Customers;

namespace YvjParfum.Api.Auth;

// Verifica el token que entrega el botón "Continuar con Google":
// 1) descarga las claves públicas de Google (y las guarda en memoria),
// 2) comprueba la firma, que lo emitió Google, que es para NUESTRA app (Google:ClientId) y que no venció.
public class GoogleTokenValidator(IConfiguration configuration) : IGoogleTokenValidator
{
    private static readonly ConfigurationManager<OpenIdConnectConfiguration> GoogleConfiguration = new(
        "https://accounts.google.com/.well-known/openid-configuration",
        new OpenIdConnectConfigurationRetriever(),
        new HttpDocumentRetriever());

    public async Task<GoogleUser> ValidateAsync(string credential)
    {
        var clientId = configuration["Google:ClientId"];

        if (string.IsNullOrWhiteSpace(clientId))
            throw new BusinessRuleException("El inicio con Google todavía no está configurado. Usa tu celular y contraseña.");

        var google = await GoogleConfiguration.GetConfigurationAsync(CancellationToken.None);

        var result = await new JsonWebTokenHandler().ValidateTokenAsync(credential, new TokenValidationParameters
        {
            ValidIssuers = ["https://accounts.google.com", "accounts.google.com"],
            ValidAudience = clientId,
            IssuerSigningKeys = google.SigningKeys,
            ValidateLifetime = true
        });

        if (!result.IsValid)
            throw new UnauthorizedException("No se pudo verificar tu cuenta de Google. Inténtalo de nuevo.");

        string? Claim(string type) => result.Claims.TryGetValue(type, out var value) ? value?.ToString() : null;

        var subject = Claim("sub") ?? throw new UnauthorizedException("La respuesta de Google no es válida.");
        var emailVerified = string.Equals(Claim("email_verified"), "true", StringComparison.OrdinalIgnoreCase);
        var email = emailVerified ? Claim("email") : null;

        return new GoogleUser(subject, email, Claim("name") ?? email ?? "Cliente");
    }
}
