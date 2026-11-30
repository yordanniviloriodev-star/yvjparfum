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

    [Range(1, 1000, ErrorMessage = "El tamaño debe estar entre 1 y 1000 ml.")]
    int SizeMl,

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

    List<PerfumeNoteRequest>? Notes = null);

public record PerfumeNoteRequest(
    [Range(1, int.MaxValue, ErrorMessage = "Debes indicar la nota olfativa.")]
    int FragranceNoteId,

    [EnumDataType(typeof(NoteLevel), ErrorMessage = "El nivel de la nota no es válido.")]
    NoteLevel Level);
