namespace YvjParfum.Application.Payments;

// Algo por lo que todavía no confirmas el pago: un pedido del carrito o el anticipo de una reserva.
public record PendingPaymentDto(
    string Kind,        // "order" o "reservation"
    int Id,
    string Name,
    string Phone,
    string Description, // "2 x Sauvage, 1 x Eros" o "Anticipo de Sauvage"
    decimal Amount,     // lo que debe pagar ahora
    DateTime CreatedAt,
    bool Overdue);      // true = lleva más de 2 horas esperando
