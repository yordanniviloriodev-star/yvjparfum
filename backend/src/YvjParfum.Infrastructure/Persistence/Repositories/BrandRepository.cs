using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Brands;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class BrandRepository(AppDbContext context) : IBrandRepository
{
    public Task<List<Brand>> GetAllAsync() =>
        context.Brands.AsNoTracking().OrderBy(b => b.Name).ToListAsync();

    public Task<Brand?> GetByIdAsync(int id) =>
        context.Brands.FirstOrDefaultAsync(b => b.Id == id);

    public Task<bool> ExistsAsync(int id) =>
        context.Brands.AnyAsync(b => b.Id == id);

    public Task<bool> NameExistsAsync(string name, int? excludeId = null) =>
        context.Brands.AnyAsync(b => b.Name == name && b.Id != excludeId);

    public Task<bool> HasPerfumesAsync(int id) =>
        context.Perfumes.AnyAsync(p => p.BrandId == id);

    public void Add(Brand brand) => context.Brands.Add(brand);

    public void Remove(Brand brand) => context.Brands.Remove(brand);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
