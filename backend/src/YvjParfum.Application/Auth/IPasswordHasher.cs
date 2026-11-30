namespace YvjParfum.Application.Auth;

// Convierte una contraseña en un hash irreversible y permite comprobarla después.
public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string hashedPassword, string password);
}
