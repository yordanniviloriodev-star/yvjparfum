using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Auth;

// Crea los tokens (JWT) que la web envía en cada petición protegida.
public interface ITokenGenerator
{
    // Token del administrador (rol Admin, dura horas).
    LoginResponse Generate(AdminUser user);

    // Token de un cliente (rol Customer, dura días para no pedirle entrar a cada rato).
    LoginResponse GenerateForCustomer(Customer customer);
}
