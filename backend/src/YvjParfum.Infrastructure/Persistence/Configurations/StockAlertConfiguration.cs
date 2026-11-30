using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Configurations;

public class StockAlertConfiguration : IEntityTypeConfiguration<StockAlert>
{
    public void Configure(EntityTypeBuilder<StockAlert> builder)
    {
        builder.Property(a => a.PhoneNumber)
               .HasMaxLength(20)
               .IsRequired();

        builder.HasOne(a => a.Perfume)
               .WithMany()
               .HasForeignKey(a => a.PerfumeId)
               .OnDelete(DeleteBehavior.Cascade);

        // Un mismo número no puede tener dos avisos pendientes para el mismo perfume.
        builder.HasIndex(a => new { a.PerfumeId, a.PhoneNumber })
               .IsUnique()
               .HasFilter("[NotifiedAt] IS NULL");
    }
}
