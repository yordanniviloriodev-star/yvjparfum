using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Perfumes;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class PerfumeRepository(AppDbContext context) : IPerfumeRepository
{
    public async Task<(List<Perfume> Items, int TotalCount)> GetPagedAsync(PerfumeQuery query)
    {
        IQueryable<Perfume> perfumes = context.Perfumes
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Category);

        // Cada filtro solo se agrega si llegó en la URL. EF Core arma un solo SQL al final.
        if (!query.IncludeInactive)
            perfumes = perfumes.Where(p => p.IsActive);

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var search = query.Search.Trim();
            perfumes = perfumes.Where(p => p.Name.Contains(search) || p.Brand.Name.Contains(search));
        }

        if (query.BrandId is not null)
            perfumes = perfumes.Where(p => p.BrandId == query.BrandId);

        if (query.CategoryId is not null)
            perfumes = perfumes.Where(p => p.CategoryId == query.CategoryId);

        if (query.Gender is not null)
            perfumes = perfumes.Where(p => p.Gender == query.Gender);

        if (query.Availability is not null)
            perfumes = perfumes.Where(p => p.Availability == query.Availability);

        if (query.HideComingSoon)
            perfumes = perfumes.Where(p => p.Availability != Availability.ComingSoon);

        if (query.IsFeatured is not null)
            perfumes = perfumes.Where(p => p.IsFeatured == query.IsFeatured);

        if (query.IsBestSeller is not null)
            perfumes = perfumes.Where(p => p.IsBestSeller == query.IsBestSeller);

        if (query.OnSale)
            perfumes = perfumes.Where(p => p.PreviousPrice != null && p.PreviousPrice > p.Price);

        if (!string.IsNullOrWhiteSpace(query.Accord))
        {
            var accords = query.Accord
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .ToList();

            // SQL Server busca dentro de la columna JSON (OPENJSON) gracias a EF Core.
            perfumes = accords.Count == 1
                ? perfumes.Where(p => p.Accords.Contains(accords[0]))
                : perfumes.Where(p => p.Accords.Any(a => accords.Contains(a)));
        }

        if (!string.IsNullOrWhiteSpace(query.Ids))
        {
            var ids = query.Ids
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(s => int.TryParse(s, out var id) ? id : 0)
                .Where(id => id > 0)
                .Take(100)
                .ToList();

            perfumes = perfumes.Where(p => ids.Contains(p.Id));
        }

        if (query.HasInspiration)
            perfumes = perfumes.Where(p => p.InspiredBy != null);

        if (!string.IsNullOrWhiteSpace(query.Format))
        {
            var format = query.Format.Trim();
            perfumes = perfumes.Where(p => p.Format == format);
        }

        if (query.MinPrice is not null)
            perfumes = perfumes.Where(p => p.Price >= query.MinPrice);

        if (query.MaxPrice is not null)
            perfumes = perfumes.Where(p => p.Price <= query.MaxPrice);

        var totalCount = await perfumes.CountAsync();

        var ordered = query.SortBy switch
        {
            PerfumeSort.PriceAsc => perfumes.OrderBy(p => p.Price),
            PerfumeSort.PriceDesc => perfumes.OrderByDescending(p => p.Price),
            PerfumeSort.Newest => perfumes.OrderByDescending(p => p.CreatedAt),
            _ => perfumes.OrderBy(p => p.Name)
        };

        var items = await ordered
            .ThenBy(p => p.Id)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public Task<Perfume?> GetDetailAsync(int id) =>
        context.Perfumes
            .AsNoTracking()
            .Include(p => p.Brand)
            .Include(p => p.Category)
            .Include(p => p.Notes)
                .ThenInclude(pn => pn.FragranceNote)
            .FirstOrDefaultAsync(p => p.Id == id);

    public Task<Perfume?> GetForUpdateAsync(int id) =>
        context.Perfumes
            .Include(p => p.Notes)
            .FirstOrDefaultAsync(p => p.Id == id);

    // Trae solo la columna de acordes de los perfumes activos; el conteo se hace en el servicio.
    public Task<List<List<string>>> GetActiveAccordsAsync() =>
        context.Perfumes
            .AsNoTracking()
            .Where(p => p.IsActive)
            .Select(p => p.Accords)
            .ToListAsync();

    public Task<int> CountExistingAsync(List<int> ids) =>
        context.Perfumes.CountAsync(p => ids.Contains(p.Id));

    public Task<List<int>> GetExistingIdsAsync(List<int> ids) =>
        context.Perfumes
            .Where(p => ids.Contains(p.Id))
            .Select(p => p.Id)
            .ToListAsync();

    public Task<List<Perfume>> GetManyForUpdateAsync(List<int> ids) =>
        context.Perfumes
            .Include(p => p.Brand)
            .Where(p => ids.Contains(p.Id))
            .ToListAsync();

    // Ofertas cuya fecha de fin ya pasó.
    public Task<List<Perfume>> GetExpiredOffersAsync(DateTime now) =>
        context.Perfumes
            .Where(p => p.OfferEndsAt != null && p.OfferEndsAt <= now)
            .ToListAsync();

    public Task<bool> ExistsAsync(string name, int brandId, int? sizeMl, int? excludeId = null) =>
        context.Perfumes.AnyAsync(p =>
            p.Name == name &&
            p.BrandId == brandId &&
            p.SizeMl == sizeMl &&
            p.Id != excludeId);

    public void Add(Perfume perfume) => context.Perfumes.Add(perfume);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
