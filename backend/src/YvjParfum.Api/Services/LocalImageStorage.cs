using YvjParfum.Application.Common.Interfaces;

namespace YvjParfum.Api.Services;

// Guarda las fotos en wwwroot/uploads/perfumes del servidor. Más adelante se puede cambiar por Cloudinary.
public class LocalImageStorage(IWebHostEnvironment environment) : IImageStorage
{
    public async Task<string> SaveAsync(Stream content, string extension)
    {
        var webRoot = environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot");
        var folder = Path.Combine(webRoot, "uploads", "perfumes");
        Directory.CreateDirectory(folder);

        // Un nombre aleatorio evita choques y que alguien adivine o sobrescriba archivos.
        var fileName = $"{Guid.NewGuid():N}{extension}";

        await using var file = File.Create(Path.Combine(folder, fileName));
        await content.CopyToAsync(file);

        return $"/uploads/perfumes/{fileName}";
    }
}
