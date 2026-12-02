namespace YvjParfum.Api.Auth;

// Configuración del token. La clave (Key) es secreta: va en User Secrets, nunca en appsettings.json.
public class JwtOptions
{
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;
    public int ExpirationMinutes { get; set; } = 480;

    // Los clientes quedan conectados 30 días para no pedirles la contraseña a cada rato.
    public int CustomerExpirationDays { get; set; } = 30;
}
