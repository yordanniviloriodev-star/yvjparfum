using YvjParfum.Application.Common.Exceptions;
using YvjParfum.Application.Customers;
using YvjParfum.Application.Perfumes;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Reservations;

public class ReservationService(IReservationRepository reservations, IPerfumeRepository perfumes)
{
    public async Task<ReservationQuoteDto> QuoteAsync(int perfumeId)
    {
        var perfume = await perfumes.GetDetailAsync(perfumeId);

        if (perfume is null || !perfume.IsActive)
            throw new NotFoundException("El perfume", perfumeId);

        return ReservationPolicy.Quote(perfume.Price, perfume.Availability);
    }

    // Cualquier persona puede reservar; si tiene la sesión iniciada, la reserva queda en su cuenta.
    public async Task<ReservationDto> CreateAsync(CreateReservationRequest request, int? customerId)
    {
        var perfume = await perfumes.GetDetailAsync(request.PerfumeId);

        if (perfume is null || !perfume.IsActive)
            throw new NotFoundException("El perfume", request.PerfumeId);

        if (perfume.Availability == Availability.Available && perfume.StockQuantity == 0)
            throw new BusinessRuleException("Este perfume se agotó. Escríbenos y lo encargamos para ti.");

        var phone = PhoneNumber.Normalize(request.Phone);

        if (await reservations.HasOpenAsync(perfume.Id, phone))
            throw new ConflictException("Ya tienes una reserva abierta de este perfume. Te escribimos por WhatsApp para completarla.");

        var quote = ReservationPolicy.Quote(perfume.Price, perfume.Availability);
        var deposit = request.Deposit ?? quote.MinimumDeposit;

        if (deposit < quote.MinimumDeposit)
            throw new BusinessRuleException($"El anticipo mínimo para este perfume es RD${quote.MinimumDeposit:N0}.");

        if (deposit > perfume.Price)
            throw new BusinessRuleException("El anticipo no puede ser mayor que el precio del perfume.");

        var reservation = new Reservation
        {
            PerfumeId = perfume.Id,
            CustomerId = customerId,
            Name = request.Name.Trim(),
            Phone = phone,
            Price = perfume.Price,
            Deposit = Math.Round(deposit, 0),
            AvailabilityAtReservation = perfume.Availability,
            Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim()
        };

        reservations.Add(reservation);
        await reservations.SaveChangesAsync();

        return ToDto((await reservations.GetDetailAsync(reservation.Id))!);
    }

    public async Task<List<ReservationDto>> GetForCustomerAsync(int customerId) =>
        (await reservations.GetForCustomerAsync(customerId)).Select(ToDto).ToList();

    // ---------- Administrador ----------

    public async Task<List<ReservationDto>> GetAllAsync(ReservationStatus? status) =>
        (await reservations.GetAllAsync(status)).Select(ToDto).ToList();

    // Cambia el estado. El inventario solo se mueve cuando hay dinero de por medio:
    //  - anticipo recibido o reserva completada → se aparta 1 unidad (si hay en inventario);
    //  - si después se cancela, esa unidad vuelve a estar a la venta.
    // StockDeducted recuerda si ya se descontó, para nunca descontar dos veces.
    public async Task<ReservationDto> UpdateStatusAsync(int id, ReservationStatus status)
    {
        var reservation = await reservations.GetForUpdateAsync(id)
            ?? throw new NotFoundException("La reserva", id);

        var previous = reservation.Status;
        if (previous == status)
            return ToDto(reservation);

        if (previous is ReservationStatus.Completed or ReservationStatus.Cancelled)
            throw new BusinessRuleException("Esta reserva ya está cerrada.");

        if (previous == ReservationStatus.DepositReceived && status == ReservationStatus.Pending)
            throw new BusinessRuleException("Ya recibiste el anticipo: la reserva no puede volver a pendiente.");

        var perfume = reservation.Perfume;

        if (status == ReservationStatus.DepositReceived)
        {
            reservation.DepositReceivedAt = DateTime.UtcNow;
            reservation.DueAt = reservation.AvailabilityAtReservation == Availability.Available
                ? DateTime.UtcNow.AddDays(ReservationPolicy.InStockHoldDays)
                : null;
        }

        if ((status is ReservationStatus.DepositReceived or ReservationStatus.Completed) && !reservation.StockDeducted)
        {
            // Si el perfume era "agotado" o "próximamente", se descuenta cuando ya hay unidades
            // (por ejemplo, al completar la reserva después de que llegó).
            reservation.StockDeducted = StockMovement.Remove(perfume, 1) > 0;
        }
        else if (status == ReservationStatus.Cancelled && reservation.StockDeducted)
        {
            StockMovement.Return(perfume, 1);
            reservation.StockDeducted = false;
        }

        reservation.Status = status;
        await reservations.SaveChangesAsync();

        return ToDto(reservation);
    }

    private static ReservationDto ToDto(Reservation r) => new(
        r.Id, r.PerfumeId, r.Perfume.Name, r.Perfume.Brand.Name, r.Perfume.ImageUrl,
        r.Name, r.Phone, r.Price, r.Deposit, r.Price - r.Deposit, r.Status, r.AvailabilityAtReservation,
        r.Notes, r.CreatedAt, r.DepositReceivedAt, r.DueAt, r.CustomerId);
}
