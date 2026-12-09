using System.ComponentModel.DataAnnotations;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Perfumes;

// Los datos que llegan para crear o actualizar un perfume.
public record PerfumeRequest(
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 150 caracteres.")]
    string Name,

    [StringLength(2000, ErrorMessage = "La descripción no puede pasar de 2000 caracteres.")]
    string? Description,

    [EnumDataType(typeof(Gender), ErrorMessage = "El género no es válido.")]
    Gender Gender,

    // Opcional: los sets de regalo no tienen un solo tamaño.
    [Range(1, 1000, ErrorMessage = "El tamaño debe estar entre 1 y 1000 ml.")]
    int? SizeMl,

    [Range(typeof(decimal), "0.01", "99999999.99",
        ParseLimitsInInvariantCulture = true,
        ConvertValueInInvariantCulture = true,
        ErrorMessage = "El precio debe ser mayor que cero.")]
    decimal Price,

    [StringLength(500, ErrorMessage = "La dirección de la imagen es demasiado larga.")]
    string? ImageUrl,

    [Range(1, int.MaxValue, ErrorMessage = "Debes indicar la marca.")]
    int BrandId,

    [Range(1, int.MaxValue, ErrorMessage = "Debes indicar la categoría.")]
    int CategoryId,

    [EnumDataType(typeof(Availability), ErrorMessage = "La disponibilidad no es válida.")]
    Availability Availability,

    bool IsActive = true,

    bool IsFeatured = false,

    List<PerfumeNoteRequest>? Notes = null,

    [StringLength(40, ErrorMessage = "La presentación no puede pasar de 40 caracteres.")]
    string? Format = null,

    [MaxLength(8, ErrorMessage = "Un perfume puede tener como máximo 8 acordes.")]
    List<string>? Accords = null,

    // Precio anterior (para ofertas). Debe ser mayor que el precio actual; null = sin oferta.
    decimal? PreviousPrice = null,

    bool IsBestSeller = false,

    // Fin de la oferta (opcional). Al llegar la fecha, el perfume vuelve a su precio anterior.
    DateTime? OfferEndsAt = null,

    [StringLength(150, ErrorMessage = "\"Inspirado en\" no puede pasar de 150 caracteres.")]
    string? InspiredBy = null,

    // Unidades en inventario. Null = no llevas la cuenta.
    [Range(0, 9999, ErrorMessage = "El inventario debe estar entre 0 y 9999.")]
    int? StockQuantity = null);

public record PerfumeNoteRequest(
    [Range(1, int.MaxValue, ErrorMessage = "Debes indicar la nota olfativa.")]
    int FragranceNoteId,

    [EnumDataType(typeof(NoteLevel), ErrorMessage = "El nivel de la nota no es válido.")]
    NoteLevel Level);
