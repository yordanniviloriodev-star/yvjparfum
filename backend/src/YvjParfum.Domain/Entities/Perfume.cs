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

    // Unidades en inventario. Null = no llevas la cuenta de este perfume (no se muestra "Quedan X").
    public int? StockQuantity { get; set; }

    // Si es true, el perfume aparece en la vitrina de la portada.
    public bool IsFeatured { get; set; }

    // Si es true, aparece en la sección "Favoritos de los clientes" (los más vendidos).
    public bool IsBestSeller { get; set; }

    // Precio anterior para mostrar una oferta: se tacha y se calcula el % de descuento.
    // Vacío (null) = el perfume no está en oferta.
    public decimal? PreviousPrice { get; set; }

    // Fecha en que termina la oferta. Al pasar esa fecha, la API devuelve el perfume a su precio anterior.
    // Null = la oferta no vence sola (o no hay oferta).
    public DateTime? OfferEndsAt { get; set; }

    // Perfume famoso al que se parece, por ejemplo "Creed Aventus". Se usa en "Huelen parecido".
    public string? InspiredBy { get; set; }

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
