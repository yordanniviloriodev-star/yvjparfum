using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Common.Models;
using YvjParfum.Application.Perfumes;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Customers;

// Todo lo que el cliente guarda en su cuenta: perfil, favoritos y carrito.
public class CustomerService(ICustomerRepository customers, IPerfumeRepository perfumes)
{
    private const int MaxQuantityPerItem = 10;

    // Todo en una sola respuesta para que la web cargue la cuenta con una petición.
    public async Task<MeDto> GetMeAsync(int customerId)
    {
        var customer = await GetAsync(customerId);

        return new MeDto(
            ToDto(customer),
            customer.FavoritePerfumeIds,
            customer.Cart.Select(l => new CartLineDto(l.PerfumeId, l.Quantity)).ToList());
    }

    public async Task<CustomerDto> UpdateProfileAsync(int customerId, UpdateProfileRequest request)
    {
        var customer = await GetAsync(customerId);

        var email = string.IsNullOrWhiteSpace(request.Email) ? null : request.Email.Trim().ToLowerInvariant();
        if (email is not null && await customers.EmailExistsAsync(email, excludeId: customerId))
            throw new ConflictException("Ese correo ya está en otra cuenta.");

        // El celular solo se puede quitar si la persona entra con Google (si no, no podría iniciar sesión).
        string? phone = null;
        if (!string.IsNullOrWhiteSpace(request.Phone))
        {
            phone = PhoneNumber.Normalize(request.Phone);
            if (await customers.PhoneExistsAsync(phone, excludeId: customerId))
                throw new ConflictException("Ese número ya está en otra cuenta.");
        }
        else if (customer.GoogleId is null)
        {
            throw new BusinessRuleException("Necesitas un celular para iniciar sesión con contraseña.");
        }

        customer.Name = request.Name.Trim();
        customer.Email = email;
        customer.Phone = phone;
        await customers.SaveChangesAsync();

        return ToDto(customer);
    }

    // Guarda la lista completa de favoritos (la web siempre envía la lista entera).
    public async Task SaveFavoritesAsync(int customerId, SaveFavoritesRequest request)
    {
        var customer = await GetAsync(customerId);
        var ids = request.PerfumeIds.Distinct().ToList();

        // Solo se guardan perfumes que existen.
        customer.FavoritePerfumeIds = await perfumes.GetExistingIdsAsync(ids);
        await customers.SaveChangesAsync();
    }

    public async Task SaveCartAsync(int customerId, SaveCartRequest request)
    {
        var customer = await GetAsync(customerId);

        var lines = request.Items
            .Where(i => i.Quantity > 0)
            .GroupBy(i => i.PerfumeId)
            .Select(g => new CartLine { PerfumeId = g.Key, Quantity = Math.Min(g.Sum(i => i.Quantity), MaxQuantityPerItem) })
            .ToList();

        var existing = await perfumes.GetExistingIdsAsync(lines.Select(l => l.PerfumeId).ToList());

        customer.Cart = lines.Where(l => existing.Contains(l.PerfumeId)).ToList();
        await customers.SaveChangesAsync();
    }

    // ---------- Administrador ----------

    public async Task<PagedResult<CustomerAdminDto>> SearchAsync(string? search, int page, int pageSize)
    {
        var (items, total) = await customers.SearchAsync(search, page, pageSize);

        return new PagedResult<CustomerAdminDto>(
            items.Select(c => new CustomerAdminDto(c.Id, c.Name, c.Phone, c.Email, c.CreatedAt, c.LastLoginAt, c.FavoritePerfumeIds.Count)).ToList(),
            page,
            pageSize,
            total);
    }

    private async Task<Customer> GetAsync(int customerId) =>
        await customers.GetByIdAsync(customerId) ?? throw new NotFoundException("El cliente", customerId);

    public static CustomerDto ToDto(Customer c) =>
        new(c.Id, c.Name, c.Phone, c.Email, c.PasswordHash is not null, c.GoogleId is not null, c.CreatedAt);
}

public record MeDto(CustomerDto Customer, IReadOnlyList<int> FavoritePerfumeIds, IReadOnlyList<CartLineDto> Cart);
