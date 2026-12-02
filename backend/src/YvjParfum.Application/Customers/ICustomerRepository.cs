using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Customers;

public interface ICustomerRepository
{
    Task<Customer?> GetByIdAsync(int id);
    Task<Customer?> GetByPhoneAsync(string phone);
    Task<Customer?> GetByGoogleIdAsync(string googleId);
    Task<Customer?> GetByEmailAsync(string email);
    Task<bool> PhoneExistsAsync(string phone, int? excludeId = null);
    Task<bool> EmailExistsAsync(string email, int? excludeId = null);
    Task<(List<Customer> Items, int TotalCount)> SearchAsync(string? search, int page, int pageSize);
    Task<List<int>> GetAllIdsAsync();
    void Add(Customer customer);
    Task SaveChangesAsync();
}
