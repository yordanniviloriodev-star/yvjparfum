using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.Categories;

public class CategoryService(ICategoryRepository repository)
{
    public async Task<List<CategoryDto>> GetAllAsync()
    {
        var categories = await repository.GetAllAsync();

        return categories.Select(ToDto).ToList();
    }

    public async Task<CategoryDto> GetByIdAsync(int id)
    {
        var category = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La categoría", id);

        return ToDto(category);
    }

    public async Task<CategoryDto> CreateAsync(CategoryRequest request)
    {
        var name = request.Name.Trim();

        if (await repository.NameExistsAsync(name))
            throw new ConflictException($"Ya existe una categoría llamada '{name}'.");

        var category = new Category { Name = name };

        repository.Add(category);
        await repository.SaveChangesAsync();

        return ToDto(category);
    }

    public async Task<CategoryDto> UpdateAsync(int id, CategoryRequest request)
    {
        var category = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La categoría", id);

        var name = request.Name.Trim();

        if (await repository.NameExistsAsync(name, excludeId: id))
            throw new ConflictException($"Ya existe una categoría llamada '{name}'.");

        category.Name = name;
        await repository.SaveChangesAsync();

        return ToDto(category);
    }

    public async Task DeleteAsync(int id)
    {
        var category = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La categoría", id);

        if (await repository.HasPerfumesAsync(id))
            throw new ConflictException("No se puede eliminar la categoría porque tiene perfumes registrados.");

        repository.Remove(category);
        await repository.SaveChangesAsync();
    }

    private static CategoryDto ToDto(Category category) => new(category.Id, category.Name);
}
