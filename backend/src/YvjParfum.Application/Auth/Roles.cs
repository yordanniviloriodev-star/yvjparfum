namespace YvjParfum.Application.Auth;

// Los dos tipos de usuario. Cada token lleva su rol, y cada endpoint dice qué rol acepta:
// así un cliente nunca puede usar las funciones del panel de administración.
public static class Roles
{
    public const string Admin = "Admin";
    public const string Customer = "Customer";
}
