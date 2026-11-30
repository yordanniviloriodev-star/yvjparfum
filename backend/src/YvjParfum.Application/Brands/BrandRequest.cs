using System.ComponentModel.DataAnnotations;

namespace YvjParfum.Application.Brands;

// Los datos que llegan para crear o actualizar una marca.
public record BrandRequest(
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 100 caracteres.")]
    string Name);
