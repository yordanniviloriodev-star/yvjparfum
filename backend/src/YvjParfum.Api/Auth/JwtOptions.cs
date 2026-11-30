namespace YvjParfum.Api.Auth;

// Configuración del token. La clave (Key) es secreta: va en User Secrets, nunca en appsettings.json.
public class JwtOptions
{
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public string Key { get; set; } = string.Empty;
    public int ExpirationMinutes { get; set; } = 480;
}
