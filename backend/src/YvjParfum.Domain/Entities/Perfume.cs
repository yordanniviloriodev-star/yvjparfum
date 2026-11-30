using YvjParfum.Domain.Common;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Domain.Entities;

public class Perfume : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Gender Gender { get; set; }
    // Tamaño en ml. Es opcional porque los sets de regalo traen varias piezas.
    public int? SizeMl { get; set; }
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public Availability Availability { get; set; } = Availability.Available;

    // Si es true, el perfume aparece en la vitrina de la portada.
    public bool IsFeatured { get; set; }

    // Presentación especial: "Set de regalo", "Body Mist", "Tester", "Mini"... Vacío = frasco normal.
    public string? Format { get; set; }

    // Acordes: la "personalidad" del aroma (Amaderado, Floral, Gourmand...).
    // EF Core guarda esta lista en una sola columna como JSON: ["Amaderado","Ambarado"].
    public List<string> Accords { get; set; } = [];

    public int BrandId { get; set; }
    public Brand Brand { get; set; } = null!;

    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;

    public ICollection<PerfumeNote> Notes { get; set; } = [];
}
