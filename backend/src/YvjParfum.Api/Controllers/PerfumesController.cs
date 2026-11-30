using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Common.Models;
using YvjParfum.Application.Perfumes;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PerfumesController(PerfumeService perfumeService) : ControllerBase
{
    // Ejemplo: GET /api/perfumes?search=khamrah&gender=Unisex&sortBy=PriceAsc&page=1&pageSize=12
    [HttpGet]
    public async Task<ActionResult<PagedResult<PerfumeListItemDto>>> GetAll([FromQuery] PerfumeQuery query) =>
        Ok(await perfumeService.GetPagedAsync(query));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PerfumeDetailDto>> GetById(int id) =>
        Ok(await perfumeService.GetByIdAsync(id));

    [HttpPost]
    public async Task<ActionResult<PerfumeDetailDto>> Create(PerfumeRequest request)
    {
        var perfume = await perfumeService.CreateAsync(request);

        return CreatedAtAction(nameof(GetById), new { id = perfume.Id }, perfume);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<PerfumeDetailDto>> Update(int id, PerfumeRequest request) =>
        Ok(await perfumeService.UpdateAsync(id, request));

    // Desactiva el perfume (borrado lógico).
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await perfumeService.DeleteAsync(id);

        return NoContent();
    }
}
