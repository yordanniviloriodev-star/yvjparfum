using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Common.Models;
using YvjParfum.Application.Perfumes;
using YvjParfum.Application.Reservations;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PerfumesController(PerfumeService perfumeService, ReservationService reservationService) : ControllerBase
{
    // Ejemplo: GET /api/perfumes?search=khamrah&gender=Unisex&sortBy=PriceAsc&page=1&pageSize=12
    [HttpGet]
    public async Task<ActionResult<PagedResult<PerfumeListItemDto>>> GetAll([FromQuery] PerfumeQuery query) =>
        Ok(await perfumeService.GetPagedAsync(query));

    // GET /api/perfumes/accords → [{ "name": "Amaderado", "count": 116 }, ...]
    [HttpGet("accords")]
    public async Task<ActionResult<List<AccordCountDto>>> GetAccords() =>
        Ok(await perfumeService.GetAccordsAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PerfumeDetailDto>> GetById(int id) =>
        Ok(await perfumeService.GetByIdAsync(id));

    // GET /api/perfumes/5/reservation-quote → anticipo sugerido para reservar ese perfume.
    [HttpGet("{id:int}/reservation-quote")]
    public async Task<ActionResult<ReservationQuoteDto>> GetReservationQuote(int id) =>
        Ok(await reservationService.QuoteAsync(id));

    [Authorize(Roles = Roles.Admin)]
    [HttpPost]
    public async Task<ActionResult<PerfumeDetailDto>> Create(PerfumeRequest request)
    {
        var perfume = await perfumeService.CreateAsync(request);

        return CreatedAtAction(nameof(GetById), new { id = perfume.Id }, perfume);
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<PerfumeDetailDto>> Update(int id, PerfumeRequest request) =>
        Ok(await perfumeService.UpdateAsync(id, request));

    // ---------- Ofertas (panel) ----------

    // POST /api/perfumes/discounts → { perfumeIds: [1,2], percent: 20, endsAt: "2026-12-31T23:59:00Z" }
    [Authorize(Roles = Roles.Admin)]
    [HttpPost("discounts")]
    public async Task<ActionResult<BulkResultDto>> ApplyDiscount(BulkDiscountRequest request) =>
        Ok(await perfumeService.ApplyDiscountAsync(request));

    // POST /api/perfumes/discounts/remove → { perfumeIds: [1,2] }
    [Authorize(Roles = Roles.Admin)]
    [HttpPost("discounts/remove")]
    public async Task<ActionResult<BulkResultDto>> RemoveDiscount(BulkPerfumeIdsRequest request) =>
        Ok(await perfumeService.RemoveDiscountAsync(request));

    private static readonly string[] AllowedImageExtensions = [".jpg", ".jpeg", ".png", ".webp"];
    private const long MaxImageBytes = 5 * 1024 * 1024; // 5 MB

    // Sube la foto de un perfume (formulario multipart con el campo "file").
    [Authorize(Roles = Roles.Admin)]
    [HttpPost("{id:int}/image")]
    public async Task<ActionResult<PerfumeDetailDto>> UploadImage(int id, IFormFile file)
    {
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!AllowedImageExtensions.Contains(extension))
            return Problem(statusCode: 400, title: "Solicitud no válida", detail: "La foto debe ser JPG, PNG o WEBP.");

        if (file.Length is 0 or > MaxImageBytes)
            return Problem(statusCode: 400, title: "Solicitud no válida", detail: "La foto debe pesar como máximo 5 MB.");

        await using var stream = file.OpenReadStream();

        return Ok(await perfumeService.UpdateImageAsync(id, stream, extension));
    }

    // Desactiva el perfume (borrado lógico).
    [Authorize(Roles = Roles.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await perfumeService.DeleteAsync(id);

        return NoContent();
    }
}
