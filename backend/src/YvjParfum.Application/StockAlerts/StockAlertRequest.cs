using System.ComponentModel.DataAnnotations;

namespace YvjParfum.Application.StockAlerts;

public record StockAlertRequest(
    [Range(1, int.MaxValue, ErrorMessage = "Debes indicar el perfume.")]
    int PerfumeId,

    [Required(ErrorMessage = "El número de celular es obligatorio.")]
    [RegularExpression(@"^\s*(\+?1)?[\s\-]?\(?(809|829|849)\)?[\s\-]?\d{3}[\s\-]?\d{4}\s*$",
        ErrorMessage = "Escribe un número dominicano válido, por ejemplo 829-000-0000.")]
    string PhoneNumber);
