namespace YvjParfum.Application.Common.Interfaces;

// Contrato para guardar imágenes. Hoy se guardan en el servidor; mañana podría ser Cloudinary sin tocar la lógica.
public interface IImageStorage
{
    // Guarda la imagen y devuelve la ruta pública, por ejemplo "/uploads/perfumes/abc.jpg".
    Task<string> SaveAsync(Stream content, string extension);
}
