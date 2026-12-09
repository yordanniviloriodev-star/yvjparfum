using System.Net;
using System.Net.Mail;
using YvjParfum.Application.Common.Interfaces;

namespace YvjParfum.Api.Services;

// Envía los avisos al administrador por correo (SMTP). Con Gmail:
//   Email:Host = smtp.gmail.com · Email:Port = 587 · Email:User = yvjparfum@gmail.com
//   Email:Password = una "contraseña de aplicación" de Google (no tu contraseña normal)
//   Email:To = a dónde llegan los avisos (si falta, se usa Admin:Email)
// Si falta la configuración, no envía nada (devuelve false) y los avisos se ven solo en el panel.
public class SmtpAdminNotifier(IConfiguration configuration, ILogger<SmtpAdminNotifier> logger) : IAdminNotifier
{
    public async Task<bool> TrySendAsync(string subject, string body)
    {
        var email = configuration.GetSection("Email");
        var host = email["Host"];
        var user = email["User"];
        var password = email["Password"];
        var to = email["To"] ?? configuration["Admin:Email"];

        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(user) ||
            string.IsNullOrWhiteSpace(password) || string.IsNullOrWhiteSpace(to))
            return false;

        var panelUrl = email["PanelUrl"];
        if (!string.IsNullOrWhiteSpace(panelUrl))
            body += $"\nConfírmalos aquí: {panelUrl.TrimEnd('/')}/admin/pagos\n";

        try
        {
            using var client = new SmtpClient(host, email.GetValue("Port", 587))
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(user, password)
            };

            using var message = new MailMessage(email["From"] ?? user, to, subject, body);
            await client.SendMailAsync(message);
            return true;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "No se pudo enviar el correo al administrador");
            return false;
        }
    }
}
