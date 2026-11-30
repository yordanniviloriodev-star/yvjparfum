using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Categories;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class CategoryRepository(AppDbContext context) : ICategoryRepository
{
    public Task<List<Category>> GetAllAsync() =>
        context.Categories.AsNoTracking().OrderBy(c => c.Name).ToListAsync();

    public Task<Category?> GetByIdAsync(int id) =>
        context.Categories.FirstOrDefaultAsync(c => c.Id == id);

    public Task<bool> ExistsAsync(int id) =>
        context.Categories.AnyAsync(c => c.Id == id);

    public Task<bool> NameExistsAsync(string name, int? excludeId = null) =>
        context.Categories.AnyAsync(c => c.Name == name && c.Id != excludeId);

    public Task<bool> HasPerfumesAsync(int id) =>
        context.Perfumes.AnyAsync(p => p.CategoryId == id);

    public void Add(Category category) => context.Categories.Add(category);

    public void Remove(Category category) => context.Categories.Remove(category);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
