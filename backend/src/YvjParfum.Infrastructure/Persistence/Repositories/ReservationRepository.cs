using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Reservations;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class ReservationRepository(AppDbContext context) : IReservationRepository
{
    private IQueryable<Reservation> WithPerfume() =>
        context.Reservations.Include(r => r.Perfume).ThenInclude(p => p.Brand);

    // Con seguimiento de cambios: el estado de la reserva y el inventario del perfume se guardan juntos.
    public Task<Reservation?> GetForUpdateAsync(int id) =>
        WithPerfume().FirstOrDefaultAsync(r => r.Id == id);

    public Task<Reservation?> GetDetailAsync(int id) =>
        WithPerfume().AsNoTracking().FirstOrDefaultAsync(r => r.Id == id);

    // ¿Ese celular ya tiene una reserva abierta (pendiente o con anticipo) de ese perfume?
    public Task<bool> HasOpenAsync(int perfumeId, string phone) =>
        context.Reservations.AnyAsync(r =>
            r.PerfumeId == perfumeId && r.Phone == phone &&
            (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.DepositReceived));

    public Task<List<Reservation>> GetForCustomerAsync(int customerId) =>
        WithPerfume().AsNoTracking()
            .Where(r => r.CustomerId == customerId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

    public Task<List<Reservation>> GetAllAsync(ReservationStatus? status)
    {
        var query = WithPerfume().AsNoTracking();
        if (status is not null)
            query = query.Where(r => r.Status == status);

        return query.OrderByDescending(r => r.CreatedAt).Take(500).ToListAsync();
    }

    public Task<List<Reservation>> GetPendingAsync() =>
        WithPerfume()
            .Where(r => r.Status == ReservationStatus.Pending)
            .OrderBy(r => r.CreatedAt)
            .ToListAsync();

    public void Add(Reservation reservation) => context.Reservations.Add(reservation);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
