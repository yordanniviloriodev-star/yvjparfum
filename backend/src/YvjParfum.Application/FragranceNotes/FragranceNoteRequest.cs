using System.ComponentModel.DataAnnotations;

namespace YvjParfum.Application.FragranceNotes;

public record FragranceNoteRequest(
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 50 caracteres.")]
    string Name);
