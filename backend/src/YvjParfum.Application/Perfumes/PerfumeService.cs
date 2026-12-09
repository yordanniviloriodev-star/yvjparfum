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
        // Las ofertas vencidas se terminan aquí mismo, al consultar: así el precio siempre es el correcto
        // aunque el trabajo en segundo plano corra pocas veces (en la nube corre cada 6 horas para que
        // la base de datos gratis pueda "dormirse" cuando nadie visita la tienda).
        await ExpireOffersAsync();

        var (items, totalCount) = await perfumes.GetPagedAsync(query);

        return new PagedResult<PerfumeListItemDto>(
            items.Select(ToListItem).ToList(),
            query.Page,
            query.PageSize,
            totalCount);
    }

    // Lista de acordes con cuántos perfumes los tienen, del más común al menos común.
    public async Task<List<AccordCountDto>> GetAccordsAsync()
    {
        var accordLists = await perfumes.GetActiveAccordsAsync();

        return accordLists
            .SelectMany(list => list)
            .GroupBy(accord => accord)
            .Select(group => new AccordCountDto(group.Key, group.Count()))
            .OrderByDescending(a => a.Count)
            .ThenBy(a => a.Name)
            .ToList();
    }

    public async Task<PerfumeDetailDto> GetByIdAsync(int id)
    {
        await ExpireOffersAsync();

        var perfume = await perfumes.GetDetailAsync(id)
            ?? throw new NotFoundException("El perfume", id);

        return ToDetail(perfume);
    }

    public async Task<PerfumeDetailDto> CreateAsync(PerfumeRequest request)
    {
        var name = request.Name.Trim();

        await ValidateReferencesAsync(request);

        if (await perfumes.ExistsAsync(name, request.BrandId, request.SizeMl))
            throw new ConflictException($"Ya existe '{name}'{SizeText(request.SizeMl)} para esa marca.");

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
            throw new ConflictException($"Ya existe '{name}'{SizeText(request.SizeMl)} para esa marca.");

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

    // ---------- Ofertas ----------

    // Rebaja un % a varios perfumes. El precio original queda en PreviousPrice (se muestra tachado).
    // Si el perfume ya estaba en oferta, el % se calcula sobre su precio original, no sobre el rebajado.
    public async Task<BulkResultDto> ApplyDiscountAsync(BulkDiscountRequest request)
    {
        if (request.EndsAt is not null && request.EndsAt <= DateTime.UtcNow)
            throw new BusinessRuleException("La fecha de fin de la oferta debe ser en el futuro.");

        var items = await perfumes.GetManyForUpdateAsync(request.PerfumeIds.Distinct().ToList());

        foreach (var perfume in items)
        {
            var original = perfume.PreviousPrice ?? perfume.Price;

            // Redondeado a pesos completos: RD$ 4,275.50 → RD$ 4,276.
            perfume.Price = Math.Round(original * (100 - request.Percent) / 100m, 0, MidpointRounding.AwayFromZero);
            perfume.PreviousPrice = original;
            perfume.OfferEndsAt = request.EndsAt;
        }

        await perfumes.SaveChangesAsync();

        return new BulkResultDto(items.Count);
    }

    // Quita la oferta: el perfume vuelve a su precio original.
    public async Task<BulkResultDto> RemoveDiscountAsync(BulkPerfumeIdsRequest request)
    {
        var items = await perfumes.GetManyForUpdateAsync(request.PerfumeIds.Distinct().ToList());

        foreach (var perfume in items)
            EndOffer(perfume);

        await perfumes.SaveChangesAsync();

        return new BulkResultDto(items.Count);
    }

    // Lo llama un proceso en segundo plano cada cierto tiempo: termina las ofertas vencidas.
    public async Task<int> ExpireOffersAsync()
    {
        var expired = await perfumes.GetExpiredOffersAsync(DateTime.UtcNow);

        foreach (var perfume in expired)
            EndOffer(perfume);

        if (expired.Count > 0)
            await perfumes.SaveChangesAsync();

        return expired.Count;
    }

    private static void EndOffer(Perfume perfume)
    {
        if (perfume.PreviousPrice is not null)
            perfume.Price = perfume.PreviousPrice.Value;

        perfume.PreviousPrice = null;
        perfume.OfferEndsAt = null;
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
        if (request.PreviousPrice is not null && request.PreviousPrice <= request.Price)
            throw new BusinessRuleException("El precio anterior (oferta) debe ser mayor que el precio actual.");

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
        perfume.IsBestSeller = request.IsBestSeller;
        perfume.PreviousPrice = request.PreviousPrice;
        perfume.OfferEndsAt = request.PreviousPrice is null ? null : request.OfferEndsAt;
        perfume.InspiredBy = string.IsNullOrWhiteSpace(request.InspiredBy) ? null : request.InspiredBy.Trim();
        perfume.StockQuantity = request.StockQuantity;

        // Si el inventario llega a 0, el perfume pasa a "Agotado" solo.
        if (perfume.StockQuantity == 0 && perfume.Availability == Availability.Available)
            perfume.Availability = Availability.OutOfStock;
        perfume.Format = string.IsNullOrWhiteSpace(request.Format) ? null : request.Format.Trim();
        perfume.Accords = NormalizeAccords(request.Accords);

        ApplyNotes(perfume, request.Notes ?? []);
    }

    private static string SizeText(int? sizeMl) => sizeMl is null ? "" : $" de {sizeMl} ml";

    // "  AMADERADO", "amaderado" y "Amaderado" quedan igual: "Amaderado". Sin repetidos ni vacíos.
    public static List<string> NormalizeAccords(IEnumerable<string>? accords) =>
        (accords ?? [])
            .Select(a => a.Trim())
            .Where(a => a.Length > 0)
            .Select(a => a.Length > 40 ? a[..40] : a)
            .Select(a => char.ToUpperInvariant(a[0]) + a[1..].ToLowerInvariant())
            .Distinct()
            .ToList();

    // Acepta un enlace de internet (http/https), una imagen subida al servidor (/uploads/...)
    // o una foto del catálogo que viene con la API (/catalogo/...).
    private static string? NormalizeImageUrl(string? imageUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
            return null;

        var url = imageUrl.Trim();

        var isWebUrl = Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);

        if (!isWebUrl && !url.StartsWith("/uploads/") && !url.StartsWith("/catalogo/"))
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
        p.Gender, p.SizeMl, p.Price, p.ImageUrl, p.IsActive, p.Availability, p.IsFeatured,
        p.Format, p.Accords, p.PreviousPrice, p.IsBestSeller, p.OfferEndsAt, p.InspiredBy, p.StockQuantity);

    private static PerfumeDetailDto ToDetail(Perfume p) => new(
        p.Id, p.Name, p.Description, p.BrandId, p.Brand.Name, p.CategoryId, p.Category.Name,
        p.Gender, p.SizeMl, p.Price, p.ImageUrl, p.IsActive, p.Availability, p.IsFeatured,
        p.Format, p.Accords, p.PreviousPrice, p.IsBestSeller,
        p.Notes
            .OrderBy(n => n.Level)
            .ThenBy(n => n.FragranceNote.Name)
            .Select(n => new PerfumeNoteDto(n.FragranceNoteId, n.FragranceNote.Name, n.Level))
            .ToList(),
        p.OfferEndsAt, p.InspiredBy, p.StockQuantity);
}
