namespace YvjParfum.Domain.Enums;

public enum ReservationStatus
{
    // El cliente pidió la reserva; falta que pague el anticipo.
    Pending = 1,

    // Recibiste el anticipo: el perfume queda apartado.
    DepositReceived = 2,

    // El cliente pagó el resto y se llevó su perfume.
    Completed = 3,

    // Se canceló (no pagó, cambió de idea...).
    Cancelled = 4
}
