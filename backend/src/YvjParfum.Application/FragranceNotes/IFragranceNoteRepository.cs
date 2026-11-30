using YvjParfum.Domain.Entities;

namespace YvjParfum.Application.FragranceNotes;

public interface IFragranceNoteRepository
{
    Task<List<FragranceNote>> GetAllAsync();
    Task<FragranceNote?> GetByIdAsync(int id);
    Task<int> CountExistingAsync(IReadOnlyCollection<int> ids);
    Task<bool> NameExistsAsync(string name, int? excludeId = null);
    Task<bool> IsUsedAsync(int id);
    void Add(FragranceNote note);
    void Remove(FragranceNote note);
    Task SaveChangesAsync();
}
