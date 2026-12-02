using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Coupons;

public interface ICouponRepository
{
    Task<Coupon?> GetByIdAsync(int id);
    Task<Coupon?> GetForCustomerAsync(int customerId, string code);
    Task<List<Coupon>> GetAvailableForCustomerAsync(int customerId, DateTime now);
    Task<List<Coupon>> GetLatestAsync(int take);
    void AddRange(IEnumerable<Coupon> coupons);
    Task SaveChangesAsync();
}
