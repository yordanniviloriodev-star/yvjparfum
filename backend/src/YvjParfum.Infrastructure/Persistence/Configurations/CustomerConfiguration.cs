using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using YvjParfum.Domain.Entities;

namespace YvjParfum.Infrastructure.Persistence.Configurations;

public class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> builder)
    {
        builder.Property(c => c.Name).HasMaxLength(100).IsRequired();
        builder.Property(c => c.Phone).HasMaxLength(15);
        builder.Property(c => c.Email).HasMaxLength(200);
        builder.Property(c => c.PasswordHash).HasMaxLength(500);
        builder.Property(c => c.GoogleId).HasMaxLength(100);

        // Únicos, pero solo cuando tienen valor (varias cuentas pueden no tener correo, por ejemplo).
        builder.HasIndex(c => c.Phone).IsUnique().HasFilter("[Phone] IS NOT NULL");
        builder.HasIndex(c => c.Email).IsUnique().HasFilter("[Email] IS NOT NULL");
        builder.HasIndex(c => c.GoogleId).IsUnique().HasFilter("[GoogleId] IS NOT NULL");

        // Favoritos: lista de ids guardada como JSON en una columna.
        builder.PrimitiveCollection(c => c.FavoritePerfumeIds).IsRequired();

        // Carrito: lista de objetos guardada como JSON en una sola columna ("Cart").
        builder.OwnsMany(c => c.Cart, cart => cart.ToJson());
    }
}
