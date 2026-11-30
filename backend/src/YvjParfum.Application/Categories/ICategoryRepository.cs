using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Categories;

public interface ICategoryRepository
{
    Task<List<Category>> GetAllAsync();
    Task<Category?> GetByIdAsync(int id);
    Task<bool> ExistsAsync(int id);
    Task<bool> NameExistsAsync(string name, int? excludeId = null);
    Task<bool> HasPerfumesAsync(int id);
    void Add(Category category);
    void Remove(Category category);
    Task SaveChangesAsync();
}
