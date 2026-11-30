using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.StockAlerts;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class StockAlertRepository(AppDbContext context) : IStockAlertRepository
{
    public Task<List<StockAlert>> GetAllAsync(bool pendingOnly) =>
        context.StockAlerts
            .AsNoTracking()
            .Include(a => a.Perfume)
                .ThenInclude(p => p.Brand)
            .Where(a => !pendingOnly || a.NotifiedAt == null)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

    public Task<List<StockAlert>> GetPendingForPerfumeAsync(int perfumeId) =>
        context.StockAlerts
            .Include(a => a.Perfume)
            .Where(a => a.PerfumeId == perfumeId && a.NotifiedAt == null)
            .ToListAsync();

    public Task<StockAlert?> GetByIdAsync(int id) =>
        context.StockAlerts.FirstOrDefaultAsync(a => a.Id == id);

    public Task<bool> PendingExistsAsync(int perfumeId, string phoneNumber) =>
        context.StockAlerts.AnyAsync(a =>
            a.PerfumeId == perfumeId &&
            a.PhoneNumber == phoneNumber &&
            a.NotifiedAt == null);

    public void Add(StockAlert alert) => context.StockAlerts.Add(alert);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
