using YvjParfum.Domain.Common;

namespace YvjParfum.Domain.Entities;

// Usuario del panel de administración. La contraseña nunca se guarda: solo su hash.
public class AdminUser : BaseEntity
{
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
}
