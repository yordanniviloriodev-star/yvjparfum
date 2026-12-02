using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Customers;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class CustomerRepository(AppDbContext context) : ICustomerRepository
{
    public Task<Customer?> GetByIdAsync(int id) =>
        context.Customers.FirstOrDefaultAsync(c => c.Id == id);

    public Task<Customer?> GetByPhoneAsync(string phone) =>
        context.Customers.FirstOrDefaultAsync(c => c.Phone == phone);

    public Task<Customer?> GetByGoogleIdAsync(string googleId) =>
        context.Customers.FirstOrDefaultAsync(c => c.GoogleId == googleId);

    public Task<Customer?> GetByEmailAsync(string email) =>
        context.Customers.FirstOrDefaultAsync(c => c.Email == email);

    public Task<bool> PhoneExistsAsync(string phone, int? excludeId = null) =>
        context.Customers.AnyAsync(c => c.Phone == phone && c.Id != excludeId);

    public Task<bool> EmailExistsAsync(string email, int? excludeId = null) =>
        context.Customers.AnyAsync(c => c.Email == email && c.Id != excludeId);

    // Búsqueda del panel por nombre, celular o correo; los más recientes primero.
    public async Task<(List<Customer> Items, int TotalCount)> SearchAsync(string? search, int page, int pageSize)
    {
        IQueryable<Customer> customers = context.Customers.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            var digits = new string(term.Where(char.IsDigit).ToArray());

            customers = customers.Where(c =>
                c.Name.Contains(term) ||
                (c.Email != null && c.Email.Contains(term)) ||
                (digits.Length >= 3 && c.Phone != null && c.Phone.Contains(digits)));
        }

        var total = await customers.CountAsync();

        var items = await customers
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }

    public Task<List<int>> GetAllIdsAsync() => context.Customers.Select(c => c.Id).ToListAsync();

    public void Add(Customer customer) => context.Customers.Add(customer);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
