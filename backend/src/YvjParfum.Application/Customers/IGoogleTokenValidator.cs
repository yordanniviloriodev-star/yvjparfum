namespace YvjParfum.Application.Customers;

// Comprueba con Google que el "credential" que llegó de la web es auténtico y devuelve los datos de la cuenta.
public interface IGoogleTokenValidator
{
    Task<GoogleUser> ValidateAsync(string credential);
}

// Email es null si Google no lo ha verificado.
public record GoogleUser(string Subject, string? Email, string Name);
