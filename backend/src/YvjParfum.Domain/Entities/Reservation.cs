using YvjParfum.Domain.Common;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Domain.Entities;

// Reserva ("apartado"): el cliente asegura un perfume pagando un anticipo y completa el pago después.
public class Reservation : BaseEntity
{
    public int PerfumeId { get; set; }
    public Perfume Perfume { get; set; } = null!;

    // Si la persona tenía la sesión iniciada, la reserva queda en su cuenta.
    public int? CustomerId { get; set; }
    public Customer? Customer { get; set; }

    public string Name { get; set; } = string.Empty;

    // Celular de 10 dígitos: 8292642947.
    public string Phone { get; set; } = string.Empty;

    // Precio del perfume el día de la reserva (se respeta aunque después cambie).
    public decimal Price { get; set; }

    // Anticipo acordado.
    public decimal Deposit { get; set; }

    public ReservationStatus Status { get; set; } = ReservationStatus.Pending;

    // Cómo estaba el perfume al reservar (disponible, agotado o próximamente).
    public Availability AvailabilityAtReservation { get; set; }

    public string? Notes { get; set; }

    public DateTime? DepositReceivedAt { get; set; }

    // Fecha límite para pagar el resto (se calcula al recibir el anticipo de un perfume disponible).
    public DateTime? DueAt { get; set; }

    // true = ya se descontó 1 unidad del inventario por esta reserva (para devolverla si se cancela).
    public bool StockDeducted { get; set; }

    // Último correo de recordatorio enviado al administrador.
    public DateTime? LastReminderAt { get; set; }
}
