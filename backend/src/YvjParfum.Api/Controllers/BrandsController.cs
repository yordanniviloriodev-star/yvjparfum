using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Brands;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BrandsController(BrandService brandService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<BrandDto>>> GetAll() =>
        Ok(await brandService.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BrandDto>> GetById(int id) =>
        Ok(await brandService.GetByIdAsync(id));

    [HttpPost]
    public async Task<ActionResult<BrandDto>> Create(BrandRequest request)
    {
        var brand = await brandService.CreateAsync(request);

        return CreatedAtAction(nameof(GetById), new { id = brand.Id }, brand);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<BrandDto>> Update(int id, BrandRequest request) =>
        Ok(await brandService.UpdateAsync(id, request));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await brandService.DeleteAsync(id);

        return NoContent();
    }
}
