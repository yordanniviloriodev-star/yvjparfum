using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Perfumes;

// Versión resumida para las tarjetas del catálogo.
public record PerfumeListItemDto(
    int Id,
    string Name,
    int BrandId,
    string BrandName,
    int CategoryId,
    string CategoryName,
    Gender Gender,
    int SizeMl,
    decimal Price,
    string? ImageUrl,
    bool IsActive,
    Availability Availability,
    bool IsFeatured);

public record PerfumeNoteDto(int FragranceNoteId, string Name, NoteLevel Level);

// Versión completa para la ficha de un perfume.
public record PerfumeDetailDto(
    int Id,
    string Name,
    string? Description,
    int BrandId,
    string BrandName,
    int CategoryId,
    string CategoryName,
    Gender Gender,
    int SizeMl,
    decimal Price,
    string? ImageUrl,
    bool IsActive,
    Availability Availability,
    bool IsFeatured,
    IReadOnlyList<PerfumeNoteDto> Notes);
