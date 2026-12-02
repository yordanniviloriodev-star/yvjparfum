using YvjParfum.Application.Auth;
using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Coupons;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Customers;

// Registro e inicio de sesión de los clientes (celular + contraseña, o Google).
public class CustomerAuthService(
    ICustomerRepository customers,
    IPasswordHasher hasher,
    ITokenGenerator tokens,
    IGoogleTokenValidator google)
{
    public async Task<CustomerAuthResponse> RegisterAsync(CustomerRegisterRequest request)
    {
        var phone = PhoneNumber.Normalize(request.Phone);

        if (await customers.PhoneExistsAsync(phone))
            throw new ConflictException("Ese número ya tiene una cuenta. Inicia sesión con tu contraseña.");

        var customer = new Customer
        {
            Name = request.Name.Trim(),
            Phone = phone,
            PasswordHash = hasher.Hash(request.Password),
            LastLoginAt = DateTime.UtcNow
        };

        // Regalo de bienvenida: 10 % de descuento en la primera compra.
        customer.Coupons.Add(CouponService.CreateWelcome());

        customers.Add(customer);
        await customers.SaveChangesAsync();

        return Build(customer, isNew: true);
    }

    public async Task<CustomerAuthResponse> LoginAsync(CustomerLoginRequest request)
    {
        // Mismo mensaje para número o contraseña incorrectos: así no se revela qué números tienen cuenta.
        const string invalid = "Número o contraseña incorrectos.";

        string phone;
        try { phone = PhoneNumber.Normalize(request.Phone); }
        catch (BusinessRuleException) { throw new UnauthorizedException(invalid); }

        var customer = await customers.GetByPhoneAsync(phone);

        if (customer?.PasswordHash is null || !hasher.Verify(customer.PasswordHash, request.Password))
            throw new UnauthorizedException(invalid);

        customer.LastLoginAt = DateTime.UtcNow;
        await customers.SaveChangesAsync();

        return Build(customer, isNew: false);
    }

    // Google ya verificó a la persona; aquí solo buscamos su cuenta o la creamos.
    public async Task<CustomerAuthResponse> LoginWithGoogleAsync(GoogleLoginRequest request)
    {
        var googleUser = await google.ValidateAsync(request.Credential);

        var customer = await customers.GetByGoogleIdAsync(googleUser.Subject);
        var isNew = false;

        if (customer is null)
        {
            // Si otra cuenta ya usa ese correo, la nueva se crea sin correo para no chocar.
            var email = googleUser.Email?.ToLowerInvariant();
            if (email is not null && await customers.EmailExistsAsync(email))
                email = null;

            customer = new Customer
            {
                Name = googleUser.Name.Length > 100 ? googleUser.Name[..100] : googleUser.Name,
                Email = email,
                GoogleId = googleUser.Subject
            };
            customer.Coupons.Add(CouponService.CreateWelcome());
            customers.Add(customer);
            isNew = true;
        }

        customer.LastLoginAt = DateTime.UtcNow;
        await customers.SaveChangesAsync();

        return Build(customer, isNew);
    }

    private CustomerAuthResponse Build(Customer customer, bool isNew)
    {
        var token = tokens.GenerateForCustomer(customer);

        return new CustomerAuthResponse(token.Token, token.ExpiresAt, CustomerService.ToDto(customer), isNew);
    }
}
