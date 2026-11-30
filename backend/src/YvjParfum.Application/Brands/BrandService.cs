using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Brands;

public class BrandService(IBrandRepository repository)
{
    public async Task<List<BrandDto>> GetAllAsync()
    {
        var brands = await repository.GetAllAsync();

        return brands.Select(ToDto).ToList();
    }

    public async Task<BrandDto> GetByIdAsync(int id)
    {
        var brand = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La marca", id);

        return ToDto(brand);
    }

    public async Task<BrandDto> CreateAsync(BrandRequest request)
    {
        var name = request.Name.Trim();

        if (await repository.NameExistsAsync(name))
            throw new ConflictException($"Ya existe una marca llamada '{name}'.");

        var brand = new Brand { Name = name };

        repository.Add(brand);
        await repository.SaveChangesAsync();

        return ToDto(brand);
    }

    public async Task<BrandDto> UpdateAsync(int id, BrandRequest request)
    {
        var brand = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La marca", id);

        var name = request.Name.Trim();

        if (await repository.NameExistsAsync(name, excludeId: id))
            throw new ConflictException($"Ya existe una marca llamada '{name}'.");

        brand.Name = name;
        await repository.SaveChangesAsync();

        return ToDto(brand);
    }

    public async Task DeleteAsync(int id)
    {
        var brand = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La marca", id);

        if (await repository.HasPerfumesAsync(id))
            throw new ConflictException("No se puede eliminar la marca porque tiene perfumes registrados.");

        repository.Remove(brand);
        await repository.SaveChangesAsync();
    }

    private static BrandDto ToDto(Brand brand) => new(brand.Id, brand.Name);
}
