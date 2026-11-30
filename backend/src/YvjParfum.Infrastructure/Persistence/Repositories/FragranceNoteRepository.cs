using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.FragranceNotes;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class FragranceNoteRepository(AppDbContext context) : IFragranceNoteRepository
{
    public Task<List<FragranceNote>> GetAllAsync() =>
        context.FragranceNotes.AsNoTracking().OrderBy(n => n.Name).ToListAsync();

    public Task<FragranceNote?> GetByIdAsync(int id) =>
        context.FragranceNotes.FirstOrDefaultAsync(n => n.Id == id);

    public Task<int> CountExistingAsync(IReadOnlyCollection<int> ids) =>
        context.FragranceNotes.CountAsync(n => ids.Contains(n.Id));

    public Task<bool> NameExistsAsync(string name, int? excludeId = null) =>
        context.FragranceNotes.AnyAsync(n => n.Name == name && n.Id != excludeId);

    public Task<bool> IsUsedAsync(int id) =>
        context.PerfumeNotes.AnyAsync(pn => pn.FragranceNoteId == id);

    public void Add(FragranceNote note) => context.FragranceNotes.Add(note);

    public void Remove(FragranceNote note) => context.FragranceNotes.Remove(note);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
