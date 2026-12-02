using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Coupons;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class CouponRepository(AppDbContext context) : ICouponRepository
{
    public Task<Coupon?> GetByIdAsync(int id) =>
        context.Coupons.FirstOrDefaultAsync(c => c.Id == id);

    public Task<Coupon?> GetForCustomerAsync(int customerId, string code) =>
        context.Coupons.FirstOrDefaultAsync(c => c.CustomerId == customerId && c.Code == code);

    // Cupones que el cliente todavía puede usar.
    public Task<List<Coupon>> GetAvailableForCustomerAsync(int customerId, DateTime now) =>
        context.Coupons
            .AsNoTracking()
            .Where(c => c.CustomerId == customerId && c.IsActive && c.UsedAt == null && (c.ExpiresAt == null || c.ExpiresAt > now))
            .OrderBy(c => c.ExpiresAt == null)
            .ThenBy(c => c.ExpiresAt)
            .ToListAsync();

    public Task<List<Coupon>> GetLatestAsync(int take) =>
        context.Coupons
            .AsNoTracking()
            .Include(c => c.Customer)
            .OrderByDescending(c => c.CreatedAt)
            .ThenByDescending(c => c.Id)
            .Take(take)
            .ToListAsync();

    public void AddRange(IEnumerable<Coupon> coupons) => context.Coupons.AddRange(coupons);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
