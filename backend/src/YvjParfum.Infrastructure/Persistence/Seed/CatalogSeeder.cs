using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Infrastructure.Persistence.Seed;

// Carga el catálogo real de YVJPARFUM (sacado de los catálogos PDF General y Novedades).
// Los datos están en catalogo-yvjparfum.json, que va "incrustado" dentro del .dll (EmbeddedResource).
// Las fotos están en YvjParfum.Api/wwwroot/catalogo/.
// Solo se ejecuta si la base de datos todavía no tiene perfumes.
public static class CatalogSeeder
{
    private const string ResourceName = "catalogo-yvjparfum.json";

    // Así se ve cada perfume dentro del JSON.
    private sealed record SeedPerfume(
        string Name,
        string Brand,
        string Category,
        Gender Gender,
        int? SizeMl,
        decimal Price,
        string? Format,
        List<string> Accords,
        string? Description,
        string? Image,
        bool IsNew);

    public static async Task SeedAsync(AppDbContext context)
    {
        if (await context.Perfumes.AnyAsync())
            return;

        var items = await ReadCatalogAsync();

        var categories = await EnsureAsync(context.Categories, c => c.Name, name => new Category { Name = name },
            items.Select(i => i.Category));

        var brands = await EnsureAsync(context.Brands, b => b.Name, name => new Brand { Name = name },
            items.Select(i => i.Brand));

        // Fechas de alta: el catálogo general primero y las novedades después,
        // así "Recién llegados" (orden por fecha) muestra las novedades.
        var start = DateTime.UtcNow.AddDays(-1);

        var perfumes = items.Select((item, index) => new Perfume
        {
            Name = item.Name,
            Brand = brands[item.Brand],
            Category = categories[item.Category],
            Gender = item.Gender,
            SizeMl = item.SizeMl,
            Price = item.Price,
            Format = item.Format,
            Accords = item.Accords,
            Description = item.Description,
            ImageUrl = item.Image,
            Availability = Availability.Available,
            CreatedAt = item.IsNew ? start.AddHours(12).AddSeconds(index) : start.AddSeconds(index)
        });

        context.Perfumes.AddRange(perfumes);
        await context.SaveChangesAsync();
    }

    private static async Task<List<SeedPerfume>> ReadCatalogAsync()
    {
        await using var stream = typeof(CatalogSeeder).Assembly.GetManifestResourceStream(ResourceName)
            ?? throw new InvalidOperationException($"No se encontró el recurso '{ResourceName}'.");

        // JsonSerializerDefaults.Web: acepta "name" o "Name" y convierte "Masculine" en Gender.Masculine.
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        options.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());

        return await JsonSerializer.DeserializeAsync<List<SeedPerfume>>(stream, options) ?? [];
    }

    // Devuelve un diccionario nombre -> entidad. Reutiliza los que ya existen y crea los que faltan.
    private static async Task<Dictionary<string, T>> EnsureAsync<T>(
        DbSet<T> set, Func<T, string> getName, Func<string, T> create, IEnumerable<string> names) where T : class
    {
        var existing = (await set.ToListAsync())
            .ToDictionary(getName, StringComparer.OrdinalIgnoreCase);

        foreach (var name in names.Distinct(StringComparer.OrdinalIgnoreCase).Where(n => !existing.ContainsKey(n)))
        {
            var entity = create(name);
            set.Add(entity);
            existing[name] = entity;
        }

        return existing;
    }
}
