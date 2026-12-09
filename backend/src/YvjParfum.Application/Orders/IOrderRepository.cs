using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Orders;

public interface IOrderRepository
{
    Task<Order?> GetForUpdateAsync(int id);
    Task<List<Order>> GetAllAsync(OrderStatus? status);
    Task<List<Order>> GetForCustomerAsync(int customerId);

    // Pedidos pendientes de pago (con seguimiento, para marcar el recordatorio).
    Task<List<Order>> GetPendingAsync();

    void Add(Order order);
    Task SaveChangesAsync();
}
