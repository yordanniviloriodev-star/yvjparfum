using System.ComponentModel.DataAnnotations;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Perfumes;

// Los filtros que llegan por la URL, por ejemplo: /api/perfumes?search=khamrah&gender=Unisex&page=2
public class PerfumeQuery
{
    public string? Search { get; init; }
    public int? BrandId { get; init; }
    public int? CategoryId { get; init; }
    public Gender? Gender { get; init; }
    public Availability? Availability { get; init; }
    public bool HideComingSoon { get; init; }
    public bool? IsFeatured { get; init; }

    // ?isBestSeller=true → solo los "Favoritos de los clientes".
    public bool? IsBestSeller { get; init; }

    // ?onSale=true → solo los que tienen precio anterior (en oferta).
    public bool OnSale { get; init; }
    public decimal? MinPrice { get; init; }
    public decimal? MaxPrice { get; init; }
    public bool IncludeInactive { get; init; }

    // Filtra por acorde: ?accord=Gourmand. Con varios separados por coma (?accord=Fresco,Cítrico)
    // devuelve los perfumes que tengan AL MENOS uno de ellos.
    public string? Accord { get; init; }

    // Perfumes concretos por id: ?ids=12,40,7 (para favoritos, carrito y comparador).
    public string? Ids { get; init; }

    // ?hasInspiration=true → solo los que tienen "Inspirado en" (sección "Huelen parecido").
    public bool HasInspiration { get; init; }

    // Filtra por presentación, por ejemplo: ?format=Set de regalo
    public string? Format { get; init; }
    public PerfumeSort SortBy { get; init; } = PerfumeSort.Name;

    [Range(1, int.MaxValue, ErrorMessage = "La página debe ser 1 o mayor.")]
    public int Page { get; init; } = 1;

    [Range(1, 100, ErrorMessage = "El tamaño de página debe estar entre 1 y 100.")]
    public int PageSize { get; init; } = 12;
}
