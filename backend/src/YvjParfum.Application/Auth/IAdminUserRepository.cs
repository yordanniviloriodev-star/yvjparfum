using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Auth;

public interface IAdminUserRepository
{
    Task<AdminUser?> GetByEmailAsync(string email);
    Task<bool> AnyAsync();
    void Add(AdminUser user);
    Task SaveChangesAsync();
}
