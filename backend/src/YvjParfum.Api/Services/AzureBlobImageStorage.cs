using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using YvjParfum.Application.Common.Interfaces;

namespace YvjParfum.Api.Services;

// Guarda las fotos que subes desde el panel en Azure Blob Storage (un "disco" en la nube).
// Se usa en producción: el disco del servidor de la API puede borrarse al actualizarla,
// pero Blob Storage conserva las fotos para siempre y las sirve rápido a todo el mundo.
// Devuelve la dirección completa: https://<cuenta>.blob.core.windows.net/fotos/abc123.jpg
public class AzureBlobImageStorage(IConfiguration configuration) : IImageStorage
{
    private static readonly Dictionary<string, string> ContentTypes = new()
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp"
    };

    public async Task<string> SaveAsync(Stream content, string extension)
    {
        var connectionString = configuration["Storage:AzureBlob:ConnectionString"]!;
        var containerName = configuration["Storage:AzureBlob:Container"] ?? "fotos";

        var container = new BlobContainerClient(connectionString, containerName);

        // La primera vez crea la carpeta ("contenedor") con lectura pública, para que la web muestre las fotos.
        await container.CreateIfNotExistsAsync(PublicAccessType.Blob);

        var blob = container.GetBlobClient($"perfumes/{Guid.NewGuid():N}{extension}");

        await blob.UploadAsync(content, new BlobUploadOptions
        {
            HttpHeaders = new BlobHttpHeaders
            {
                ContentType = ContentTypes.GetValueOrDefault(extension, "application/octet-stream"),
                // Las fotos nunca cambian (cada una tiene un nombre único): el navegador puede guardarlas un año.
                CacheControl = "public, max-age=31536000, immutable"
            }
        });

        return blob.Uri.ToString();
    }
}
