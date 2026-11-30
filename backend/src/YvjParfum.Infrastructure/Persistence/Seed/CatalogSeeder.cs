using Microsoft.EntityFrameworkCore;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Infrastructure.Persistence.Seed;

// Datos de ejemplo para desarrollo. Solo se cargan si todavía no hay perfumes.
// Los precios son de ejemplo: cámbialos por los reales de YVJPARFUM.
public static class CatalogSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        if (await context.Perfumes.AnyAsync())
            return;

        var categories = await EnsureAsync(context.Categories, c => c.Name, name => new Category { Name = name },
            ["Árabe", "Diseñador", "Nicho"]);

        var brands = await EnsureAsync(context.Brands, b => b.Name, name => new Brand { Name = name },
            ["Lattafa", "Armaf", "Afnan", "Giorgio Armani", "Prada", "Jean Paul Gaultier", "Xerjoff"]);

        var notes = await EnsureAsync(context.FragranceNotes, n => n.Name, name => new FragranceNote { Name = name },
            ["Bergamota", "Canela", "Dátil", "Vainilla", "Haba tonka", "Piña", "Abedul", "Ámbar", "Manzana",
             "Lavanda", "Notas marinas", "Pachulí", "Pera", "Neroli", "Almizcle", "Coco", "Miel", "Tabaco"]);

        Perfume Create(
            string name, string brand, string category, Gender gender, int sizeMl, decimal price,
            string description, (string Note, NoteLevel Level)[] perfumeNotes,
            Availability availability = Availability.Available) => new()
        {
            Name = name,
            Brand = brands[brand],
            Category = categories[category],
            Gender = gender,
            SizeMl = sizeMl,
            Price = price,
            Description = description,
            Availability = availability,
            Notes = perfumeNotes
                .Select(n => new PerfumeNote { FragranceNote = notes[n.Note], Level = n.Level })
                .ToList()
        };

        context.Perfumes.AddRange(
            Create("Khamrah", "Lattafa", "Árabe", Gender.Unisex, 100, 3800m,
                "Cálido y especiado, con dátiles y vainilla. Ideal para la noche.",
                [("Canela", NoteLevel.Top), ("Bergamota", NoteLevel.Top), ("Dátil", NoteLevel.Heart),
                 ("Vainilla", NoteLevel.Base), ("Haba tonka", NoteLevel.Base)]),
            Create("Club de Nuit Intense Man", "Armaf", "Árabe", Gender.Masculine, 105, 4200m,
                "Frutal y ahumado, con piña y abedul. Muy duradero.",
                [("Piña", NoteLevel.Top), ("Bergamota", NoteLevel.Top), ("Abedul", NoteLevel.Heart),
                 ("Ámbar", NoteLevel.Base), ("Almizcle", NoteLevel.Base)]),
            Create("9PM", "Afnan", "Árabe", Gender.Masculine, 100, 3500m,
                "Dulce y seductor, con manzana, canela y vainilla.",
                [("Manzana", NoteLevel.Top), ("Canela", NoteLevel.Top), ("Lavanda", NoteLevel.Heart),
                 ("Vainilla", NoteLevel.Base), ("Ámbar", NoteLevel.Base)]),
            Create("Acqua di Giò", "Giorgio Armani", "Diseñador", Gender.Masculine, 100, 7500m,
                "Fresco y marino, perfecto para el día y el calor.",
                [("Notas marinas", NoteLevel.Top), ("Bergamota", NoteLevel.Top), ("Neroli", NoteLevel.Heart),
                 ("Pachulí", NoteLevel.Base)]),
            Create("Paradoxe", "Prada", "Diseñador", Gender.Feminine, 90, 8900m,
                "Floral y ambarado, moderno y elegante.",
                [("Pera", NoteLevel.Top), ("Bergamota", NoteLevel.Top), ("Neroli", NoteLevel.Heart),
                 ("Ámbar", NoteLevel.Base), ("Almizcle", NoteLevel.Base)],
                Availability.OutOfStock),
            Create("Le Beau", "Jean Paul Gaultier", "Diseñador", Gender.Masculine, 125, 7900m,
                "Tropical y cremoso, con coco y haba tonka.",
                [("Bergamota", NoteLevel.Top), ("Coco", NoteLevel.Heart), ("Haba tonka", NoteLevel.Base)]),
            Create("Naxos", "Xerjoff", "Nicho", Gender.Unisex, 100, 18500m,
                "Miel, tabaco y lavanda: un clásico de lujo.",
                [("Lavanda", NoteLevel.Top), ("Bergamota", NoteLevel.Top), ("Miel", NoteLevel.Heart),
                 ("Canela", NoteLevel.Heart), ("Tabaco", NoteLevel.Base), ("Vainilla", NoteLevel.Base)],
                Availability.ComingSoon));

        await context.SaveChangesAsync();
    }

    // Devuelve un diccionario nombre -> entidad. Reutiliza los que ya existen y crea los que faltan.
    private static async Task<Dictionary<string, T>> EnsureAsync<T>(
        DbSet<T> set, Func<T, string> getName, Func<string, T> create, string[] names) where T : class
    {
        var existing = (await set.ToListAsync())
            .ToDictionary(getName, StringComparer.OrdinalIgnoreCase);

        foreach (var name in names.Where(n => !existing.ContainsKey(n)))
        {
            var entity = create(name);
            set.Add(entity);
            existing[name] = entity;
        }

        return existing;
    }
}
