namespace YvjParfum.Application.Common.Interfaces;

// Envía un aviso al administrador (por ejemplo, un correo).
// Devuelve false si no se pudo enviar o si no está configurado: así se reintenta más tarde.
public interface IAdminNotifier
{
    Task<bool> TrySendAsync(string subject, string body);
}
