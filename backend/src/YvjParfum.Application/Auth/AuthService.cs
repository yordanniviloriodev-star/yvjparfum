using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Auth;

public class AuthService(IAdminUserRepository users, IPasswordHasher hasher, ITokenGenerator tokens)
{
    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var user = await users.GetByEmailAsync(request.Email.Trim().ToLowerInvariant());

        // El mismo mensaje para correo o contraseña incorrectos: así no se revela qué correos existen.
        if (user is null || !hasher.Verify(user.PasswordHash, request.Password))
            throw new UnauthorizedException("Correo o contraseña incorrectos.");

        return tokens.Generate(user);
    }

    // Crea el primer administrador con los datos de la configuración, solo si todavía no existe ninguno.
    public async Task EnsureAdminAsync(string email, string password)
    {
        if (await users.AnyAsync())
            return;

        users.Add(new AdminUser
        {
            Email = email.Trim().ToLowerInvariant(),
            PasswordHash = hasher.Hash(password)
        });

        await users.SaveChangesAsync();
    }
}
