using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Configurations;

public class ReservationConfiguration : IEntityTypeConfiguration<Reservation>
{
    public void Configure(EntityTypeBuilder<Reservation> builder)
    {
        builder.Property(r => r.Name).HasMaxLength(100).IsRequired();
        builder.Property(r => r.Phone).HasMaxLength(15).IsRequired();
        builder.Property(r => r.Notes).HasMaxLength(500);
        builder.Property(r => r.Price).HasPrecision(10, 2);
        builder.Property(r => r.Deposit).HasPrecision(10, 2);

        builder.HasOne(r => r.Perfume)
               .WithMany()
               .HasForeignKey(r => r.PerfumeId)
               .OnDelete(DeleteBehavior.Restrict);

        // Si se borra la cuenta del cliente, la reserva se conserva (sin cuenta).
        builder.HasOne(r => r.Customer)
               .WithMany()
               .HasForeignKey(r => r.CustomerId)
               .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(r => new { r.PerfumeId, r.Phone });
        builder.HasIndex(r => r.Status);
    }
}
