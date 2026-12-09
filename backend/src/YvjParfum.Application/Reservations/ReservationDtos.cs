using System.ComponentModel.DataAnnotations;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Reservations;

public record CreateReservationRequest(
    [Range(1, int.MaxValue, ErrorMessage = "Falta el perfume.")]
    int PerfumeId,

    [Required(ErrorMessage = "Escribe tu nombre.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 100 caracteres.")]
    string Name,

    [Required(ErrorMessage = "Escribe tu celular.")]
    [StringLength(20, ErrorMessage = "El número es demasiado largo.")]
    string Phone,

    // Anticipo que quiere dar. Null = el mínimo sugerido.
    decimal? Deposit,

    [StringLength(500, ErrorMessage = "La nota no puede pasar de 500 caracteres.")]
    string? Notes);

public record ReservationDto(
    int Id,
    int PerfumeId,
    string PerfumeName,
    string BrandName,
    string? ImageUrl,
    string Name,
    string Phone,
    decimal Price,
    decimal Deposit,
    decimal Balance,
    ReservationStatus Status,
    Availability AvailabilityAtReservation,
    string? Notes,
    DateTime CreatedAt,
    DateTime? DepositReceivedAt,
    DateTime? DueAt,
    int? CustomerId);

public record UpdateReservationStatusRequest(
    [EnumDataType(typeof(ReservationStatus), ErrorMessage = "El estado no es válido.")]
    ReservationStatus Status);
