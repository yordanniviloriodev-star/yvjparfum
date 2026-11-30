using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.FragranceNotes;

public class FragranceNoteService(IFragranceNoteRepository repository)
{
    public async Task<List<FragranceNoteDto>> GetAllAsync()
    {
        var notes = await repository.GetAllAsync();

        return notes.Select(ToDto).ToList();
    }

    public async Task<FragranceNoteDto> GetByIdAsync(int id)
    {
        var note = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La nota olfativa", id);

        return ToDto(note);
    }

    public async Task<FragranceNoteDto> CreateAsync(FragranceNoteRequest request)
    {
        var name = request.Name.Trim();

        if (await repository.NameExistsAsync(name))
            throw new ConflictException($"Ya existe una nota olfativa llamada '{name}'.");

        var note = new FragranceNote { Name = name };

        repository.Add(note);
        await repository.SaveChangesAsync();

        return ToDto(note);
    }

    public async Task<FragranceNoteDto> UpdateAsync(int id, FragranceNoteRequest request)
    {
        var note = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La nota olfativa", id);

        var name = request.Name.Trim();

        if (await repository.NameExistsAsync(name, excludeId: id))
            throw new ConflictException($"Ya existe una nota olfativa llamada '{name}'.");

        note.Name = name;
        await repository.SaveChangesAsync();

        return ToDto(note);
    }

    public async Task DeleteAsync(int id)
    {
        var note = await repository.GetByIdAsync(id)
            ?? throw new NotFoundException("La nota olfativa", id);

        if (await repository.IsUsedAsync(id))
            throw new ConflictException("No se puede eliminar la nota porque la usan uno o más perfumes.");

        repository.Remove(note);
        await repository.SaveChangesAsync();
    }

    private static FragranceNoteDto ToDto(FragranceNote note) => new(note.Id, note.Name);
}
