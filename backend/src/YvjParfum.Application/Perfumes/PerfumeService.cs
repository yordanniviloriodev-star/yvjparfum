using YvjParfum.Application.Brands;
using YvjParfum.Application.Categories;
using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Common.Interfaces;
using YvjParfum.Application.Common.Models;
using YvjParfum.Application.FragranceNotes;
using YvjParfum.Application.StockAlerts;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Perfumes;

public class PerfumeService(
    IPerfumeRepository perfumes,
    IBrandRepository brands,
    ICategoryRepository categories,
    IFragranceNoteRepository fragranceNotes,
    StockAlertService stockAlerts,
    IImageStorage imageStorage)
{
    public async Task<PagedResult<PerfumeListItemDto>> GetPagedAsync(PerfumeQuery query)
    {
        var (items, totalCount) = await perfumes.GetPagedAsync(query);

        return new PagedResult<PerfumeListItemDto>(
            items.Select(ToListItem).ToList(),
            query.Page,
            query.PageSize,
            totalCount);
    }

    public async Task<PerfumeDetailDto> GetByIdAsync(int id)
    {
        var perfume = await perfumes.GetDetailAsync(id)
            ?? throw new NotFoundException("El perfume", id);

        return ToDetail(perfume);
    }

    public async Task<PerfumeDetailDto> CreateAsync(PerfumeRequest request)
    {
        var name = request.Name.Trim();

        await ValidateReferencesAsync(request);

        if (await perfumes.ExistsAsync(name, request.BrandId, request.SizeMl))
            throw new ConflictException($"Ya existe '{name}' de {request.SizeMl} ml para esa marca.");

        var perfume = new Perfume();
        ApplyRequest(perfume, request, name);

        perfumes.Add(perfume);
        await perfumes.SaveChangesAsync();

        return await GetByIdAsync(perfume.Id);
    }

    public async Task<PerfumeDetailDto> UpdateAsync(int id, PerfumeRequest request)
    {
        var perfume = await perfumes.GetForUpdateAsync(id)
            ?? throw new NotFoundException("El perfume", id);

        var name = request.Name.Trim();

        await ValidateReferencesAsync(request);

        if (await perfumes.ExistsAsync(name, request.BrandId, request.SizeMl, excludeId: id))
            throw new ConflictException($"Ya existe '{name}' de {request.SizeMl} ml para esa marca.");

        var wasAvailable = perfume.Availability == Availability.Available;

        ApplyRequest(perfume, request, name);
        await perfumes.SaveChangesAsync();

        // Si el perfume vuelve a estar disponible, se avisa a quienes lo estaban esperando.
        if (!wasAvailable && perfume.Availability == Availability.Available)
            await stockAlerts.NotifyRestockAsync(id);

        return await GetByIdAsync(id);
    }

    public async Task<PerfumeDetailDto> UpdateImageAsync(int id, Stream content, string extension)
    {
        var perfume = await perfumes.GetForUpdateAsync(id)
            ?? throw new NotFoundException("El perfume", id);

        perfume.ImageUrl = await imageStorage.SaveAsync(content, extension);
        await perfumes.SaveChangesAsync();

        return await GetByIdAsync(id);
    }

    // Borrado lógico (soft delete): el perfume se desactiva, no se borra,
    // para no perder el historial de ventas que lo mencione.
    public async Task DeleteAsync(int id)
    {
        var perfume = await perfumes.GetForUpdateAsync(id)
            ?? throw new NotFoundException("El perfume", id);

        perfume.IsActive = false;
        await perfumes.SaveChangesAsync();
    }

    private async Task ValidateReferencesAsync(PerfumeRequest request)
    {
        if (!await brands.ExistsAsync(request.BrandId))
            throw new BusinessRuleException($"La marca con id '{request.BrandId}' no existe.");

        if (!await categories.ExistsAsync(request.CategoryId))
            throw new BusinessRuleException($"La categoría con id '{request.CategoryId}' no existe.");

        var noteIds = (request.Notes ?? []).Select(n => n.FragranceNoteId).ToList();

        if (noteIds.Count != noteIds.Distinct().Count())
            throw new BusinessRuleException("Una nota olfativa no puede repetirse en el mismo perfume.");

        if (noteIds.Count > 0 && await fragranceNotes.CountExistingAsync(noteIds) != noteIds.Count)
            throw new BusinessRuleException("Una o más notas olfativas no existen.");
    }

    private static void ApplyRequest(Perfume perfume, PerfumeRequest request, string name)
    {
        perfume.Name = name;
        perfume.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        perfume.Gender = request.Gender;
        perfume.SizeMl = request.SizeMl;
        perfume.Price = request.Price;
        perfume.ImageUrl = NormalizeImageUrl(request.ImageUrl);
        perfume.BrandId = request.BrandId;
        perfume.CategoryId = request.CategoryId;
        perfume.Availability = request.Availability;
        perfume.IsActive = request.IsActive;
        perfume.IsFeatured = request.IsFeatured;

        ApplyNotes(perfume, request.Notes ?? []);
    }

    // Acepta un enlace de internet (http/https) o una imagen subida al servidor (/uploads/...).
    private static string? NormalizeImageUrl(string? imageUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
            return null;

        var url = imageUrl.Trim();

        var isWebUrl = Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);

        if (!isWebUrl && !url.StartsWith("/uploads/"))
            throw new BusinessRuleException("La imagen debe ser un enlace que empiece por http:// o https://.");

        return url;
    }

    // Sincroniza las notas: quita las que ya no vienen, actualiza el nivel de las que siguen y agrega las nuevas.
    private static void ApplyNotes(Perfume perfume, List<PerfumeNoteRequest> requested)
    {
        var toRemove = perfume.Notes
            .Where(n => requested.All(r => r.FragranceNoteId != n.FragranceNoteId))
            .ToList();

        foreach (var note in toRemove)
            perfume.Notes.Remove(note);

        foreach (var item in requested)
        {
            var existing = perfume.Notes.FirstOrDefault(n => n.FragranceNoteId == item.FragranceNoteId);

            if (existing is null)
                perfume.Notes.Add(new PerfumeNote { FragranceNoteId = item.FragranceNoteId, Level = item.Level });
            else
                existing.Level = item.Level;
        }
    }

    private static PerfumeListItemDto ToListItem(Perfume p) => new(
        p.Id, p.Name, p.BrandId, p.Brand.Name, p.CategoryId, p.Category.Name,
        p.Gender, p.SizeMl, p.Price, p.ImageUrl, p.IsActive, p.Availability, p.IsFeatured);

    private static PerfumeDetailDto ToDetail(Perfume p) => new(
        p.Id, p.Name, p.Description, p.BrandId, p.Brand.Name, p.CategoryId, p.Category.Name,
        p.Gender, p.SizeMl, p.Price, p.ImageUrl, p.IsActive, p.Availability, p.IsFeatured,
        p.Notes
            .OrderBy(n => n.Level)
            .ThenBy(n => n.FragranceNote.Name)
            .Select(n => new PerfumeNoteDto(n.FragranceNoteId, n.FragranceNote.Name, n.Level))
            .ToList());
}
