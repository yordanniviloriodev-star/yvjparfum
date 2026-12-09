using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Reservations;

public interface IReservationRepository
{
    Task<Reservation?> GetForUpdateAsync(int id);
    Task<Reservation?> GetDetailAsync(int id);
    Task<bool> HasOpenAsync(int perfumeId, string phone);
    Task<List<Reservation>> GetForCustomerAsync(int customerId);
    Task<List<Reservation>> GetAllAsync(ReservationStatus? status);
    // Reservas esperando el anticipo (con seguimiento, para marcar el recordatorio).
    Task<List<Reservation>> GetPendingAsync();
    void Add(Reservation reservation);
    Task SaveChangesAsync();
}
