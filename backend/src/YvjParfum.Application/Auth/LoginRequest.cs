using System.ComponentModel.DataAnnotations;

namespace YvjParfum.Application.Auth;

public record LoginRequest(
    [Required(ErrorMessage = "El correo es obligatorio.")]
    [EmailAddress(ErrorMessage = "El correo no es válido.")]
    string Email,

    [Required(ErrorMessage = "La contraseña es obligatoria.")]
    string Password);

public record LoginResponse(string Token, DateTime ExpiresAt);
