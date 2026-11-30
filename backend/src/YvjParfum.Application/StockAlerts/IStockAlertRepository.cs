using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.StockAlerts;

public interface IStockAlertRepository
{
    Task<List<StockAlert>> GetAllAsync(bool pendingOnly);
    Task<List<StockAlert>> GetPendingForPerfumeAsync(int perfumeId);
    Task<StockAlert?> GetByIdAsync(int id);
    Task<bool> PendingExistsAsync(int perfumeId, string phoneNumber);
    void Add(StockAlert alert);
    Task SaveChangesAsync();
}
