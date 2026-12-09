using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.Property(o => o.Name).HasMaxLength(100).IsRequired();
        builder.Property(o => o.Phone).HasMaxLength(15).IsRequired();
        builder.Property(o => o.Address).HasMaxLength(200).IsRequired();
        builder.Property(o => o.PaymentMethod).HasMaxLength(20).IsRequired();
        builder.Property(o => o.Comments).HasMaxLength(500);
        builder.Property(o => o.CouponCode).HasMaxLength(20);

        builder.Property(o => o.Subtotal).HasPrecision(10, 2);
        builder.Property(o => o.Discount).HasPrecision(10, 2);
        builder.Property(o => o.Shipping).HasPrecision(10, 2);
        builder.Property(o => o.PaymentFee).HasPrecision(10, 2);
        builder.Property(o => o.Total).HasPrecision(10, 2);

        // Las líneas del pedido se guardan como JSON en una sola columna ("Lines").
        builder.OwnsMany(o => o.Lines, lines =>
        {
            lines.ToJson();
            lines.Property(l => l.UnitPrice).HasPrecision(10, 2);
        });

        // Si se borra la cuenta del cliente, el pedido se conserva (sin cuenta).
        builder.HasOne(o => o.Customer)
               .WithMany()
               .HasForeignKey(o => o.CustomerId)
               .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(o => o.Status);
    }
}
