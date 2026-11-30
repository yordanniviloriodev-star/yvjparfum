using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Brands;

// El contrato: qué necesita la aplicación para trabajar con marcas, sin saber cómo se guardan.
public interface IBrandRepository
{
    Task<List<Brand>> GetAllAsync();
    Task<Brand?> GetByIdAsync(int id);
    Task<bool> ExistsAsync(int id);
    Task<bool> NameExistsAsync(string name, int? excludeId = null);
    Task<bool> HasPerfumesAsync(int id);
    void Add(Brand brand);
    void Remove(Brand brand);
    Task SaveChangesAsync();
}
