using System.ComponentModel.DataAnnotations;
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
    int? SizeMl,
    decimal Price,
    string? ImageUrl,
    bool IsActive,
    Availability Availability,
    bool IsFeatured,
    string? Format,
    IReadOnlyList<string> Accords,
    decimal? PreviousPrice,
    bool IsBestSeller,
    DateTime? OfferEndsAt,
    string? InspiredBy,
    int? StockQuantity);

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
    int? SizeMl,
    decimal Price,
    string? ImageUrl,
    bool IsActive,
    Availability Availability,
    bool IsFeatured,
    string? Format,
    IReadOnlyList<string> Accords,
    decimal? PreviousPrice,
    bool IsBestSeller,
    IReadOnlyList<PerfumeNoteDto> Notes,
    DateTime? OfferEndsAt,
    string? InspiredBy,
    int? StockQuantity);

// Descuento masivo desde el panel: rebaja un % a varios perfumes a la vez, con fecha de fin opcional.
public record BulkDiscountRequest(
    [MinLength(1, ErrorMessage = "Elige al menos un perfume.")]
    List<int> PerfumeIds,

    [Range(1, 90, ErrorMessage = "El descuento debe estar entre 1 % y 90 %.")]
    int Percent,

    DateTime? EndsAt);

public record BulkPerfumeIdsRequest(
    [MinLength(1, ErrorMessage = "Elige al menos un perfume.")]
    List<int> PerfumeIds);

public record BulkResultDto(int Updated);

// Un acorde y cuántos perfumes activos lo tienen (para los filtros del catálogo).
public record AccordCountDto(string Name, int Count);
