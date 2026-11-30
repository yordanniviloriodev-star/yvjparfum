using YvjParfum.Domain.Common;

namespace YvjParfum.Domain.Entities;

// Una persona que pidió que le avisen cuando un perfume esté disponible.
public class StockAlert : BaseEntity
{
    public int PerfumeId { get; set; }
    public Perfume Perfume { get; set; } = null!;

    public string PhoneNumber { get; set; } = string.Empty;

    // Fecha en que se le avisó. Mientras sea null, el aviso está pendiente.
    public DateTime? NotifiedAt { get; set; }
}
