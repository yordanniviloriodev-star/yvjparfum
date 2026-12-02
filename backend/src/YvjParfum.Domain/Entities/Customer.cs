using YvjParfum.Domain.Common;

namespace YvjParfum.Domain.Entities;

// Cliente con cuenta en la web. Puede entrar con su celular + contraseña o con Google
// (por eso Phone, PasswordHash y GoogleId son opcionales: basta con una de las dos formas).
public class Customer : BaseEntity
{
    public string Name { get; set; } = string.Empty;

    // Celular dominicano de 10 dígitos, sin guiones: 8292642947.
    public string? Phone { get; set; }

    public string? Email { get; set; }

    // Hash de la contraseña (nunca la contraseña real). Null si solo entra con Google.
    public string? PasswordHash { get; set; }

    // Identificador único que Google da a cada cuenta ("sub" del token de Google).
    public string? GoogleId { get; set; }

    public DateTime? LastLoginAt { get; set; }

    // Perfumes favoritos guardados en la cuenta. EF Core los guarda como JSON: [12, 40, 7].
    public List<int> FavoritePerfumeIds { get; set; } = [];

    // Carrito guardado en la cuenta, para verlo igual en el celular y en la computadora.
    public List<CartLine> Cart { get; set; } = [];

    public ICollection<Coupon> Coupons { get; set; } = [];
}

// Una línea del carrito: qué perfume y cuántos.
public class CartLine
{
    public int PerfumeId { get; set; }
    public int Quantity { get; set; }
}
