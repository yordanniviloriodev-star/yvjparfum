using Microsoft.EntityFrameworkCore;
using YvjParfum.Application.Orders;
using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Infrastructure.Persistence.Repositories;

public class OrderRepository(AppDbContext context) : IOrderRepository
{
    // Con seguimiento de cambios: el estado del pedido y el inventario se guardan juntos.
    public Task<Order?> GetForUpdateAsync(int id) =>
        context.Orders.FirstOrDefaultAsync(o => o.Id == id);

    public Task<List<Order>> GetAllAsync(OrderStatus? status)
    {
        var query = context.Orders.AsNoTracking();
        if (status is not null)
            query = query.Where(o => o.Status == status);

        return query.OrderByDescending(o => o.CreatedAt).Take(500).ToListAsync();
    }

    public Task<List<Order>> GetForCustomerAsync(int customerId) =>
        context.Orders.AsNoTracking()
            .Where(o => o.CustomerId == customerId)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

    public Task<List<Order>> GetPendingAsync() =>
        context.Orders
            .Where(o => o.Status == OrderStatus.Pending)
            .OrderBy(o => o.CreatedAt)
            .ToListAsync();

    public void Add(Order order) => context.Orders.Add(order);

    public Task SaveChangesAsync() => context.SaveChangesAsync();
}
