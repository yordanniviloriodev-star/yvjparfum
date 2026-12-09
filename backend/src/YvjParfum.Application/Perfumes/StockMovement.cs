using YvjParfum.Domain.Entities;
using YvjParfum.Domain.Enums;

namespace YvjParfum.Application.Perfumes;

// Única puerta para mover el inventario: así pedidos y reservas siguen exactamente las mismas reglas.
// Si el perfume no lleva inventario (StockQuantity = null), no se hace nada.
public static class StockMovement
{
    // Saca unidades (venta pagada o anticipo recibido). Devuelve cuántas se sacaron de verdad.
    public static int Remove(Perfume? perfume, int quantity)
    {
        if (perfume?.StockQuantity is not int stock || stock == 0)
            return 0;

        var removed = Math.Min(stock, quantity);
        perfume.StockQuantity = stock - removed;

        // Sin unidades: la web lo muestra como agotado (y se puede reservar).
        if (perfume.StockQuantity == 0 && perfume.Availability == Availability.Available)
            perfume.Availability = Availability.OutOfStock;

        return removed;
    }

    // Devuelve unidades (cancelación de algo que ya estaba pagado).
    public static void Return(Perfume? perfume, int quantity)
    {
        if (perfume?.StockQuantity is not int stock)
            return;

        perfume.StockQuantity = stock + quantity;

        if (perfume.Availability == Availability.OutOfStock)
            perfume.Availability = Availability.Available;
    }
}
