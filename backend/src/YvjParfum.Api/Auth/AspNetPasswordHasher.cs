using Microsoft.AspNetCore.Identity;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Api.Auth;

// Usa el algoritmo de ASP.NET Core Identity (PBKDF2 con sal) para no reinventar la criptografía.
public class AspNetPasswordHasher : YvjParfum.Application.Auth.IPasswordHasher
{
    private readonly PasswordHasher<AdminUser> _hasher = new();

    public string Hash(string password) => _hasher.HashPassword(new AdminUser(), password);

    public bool Verify(string hashedPassword, string password) =>
        _hasher.VerifyHashedPassword(new AdminUser(), hashedPassword, password)
            is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
}
