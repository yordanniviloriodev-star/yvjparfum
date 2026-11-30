namespace YvjParfum.Domain.Enums;

public enum Availability
{
    Available = 1,   // Disponible: se puede pedir
    OutOfStock = 2,  // Agotado: se puede pedir aviso de reposición
    ComingSoon = 3   // Próximamente: aún no está en el catálogo
}
