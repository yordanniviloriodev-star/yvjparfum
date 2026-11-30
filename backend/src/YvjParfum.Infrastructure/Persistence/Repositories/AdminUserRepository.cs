using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Auth;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class AdminUserRepository(AppDbContext context) : IAdminUserRepository
{
    public Task<AdminUser?> GetByEmailAsync(string email) =>
        context.AdminUsers.FirstOrDefaultAsync(u => u.Email == email);

    public Task<bool> AnyAsync() => context.AdminUsers.AnyAsync();

    public void Add(AdminUser user) => context.AdminUsers.Add(user);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
