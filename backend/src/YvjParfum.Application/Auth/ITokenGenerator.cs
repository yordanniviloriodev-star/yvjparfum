using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Auth;

// Crea el token (JWT) que el panel envía en cada petición protegida.
public interface ITokenGenerator
{
    LoginResponse Generate(AdminUser user);
}
