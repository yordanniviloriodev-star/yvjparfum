using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Perfumes;

public interface IPerfumeRepository
{
    Task<(List<Perfume> Items, int TotalCount)> GetPagedAsync(PerfumeQuery query);
    Task<Perfume?> GetDetailAsync(int id);
    Task<Perfume?> GetForUpdateAsync(int id);
    Task<bool> ExistsAsync(string name, int brandId, int? sizeMl, int? excludeId = null);
    Task<List<List<string>>> GetActiveAccordsAsync();
    Task<int> CountExistingAsync(List<int> ids);
    Task<List<int>> GetExistingIdsAsync(List<int> ids);
    Task<List<Perfume>> GetManyForUpdateAsync(List<int> ids);
    Task<List<Perfume>> GetExpiredOffersAsync(DateTime now);
    void Add(Perfume perfume);
    Task SaveChangesAsync();
}
