using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.Categories;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController(CategoryService categoryService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<CategoryDto>>> GetAll() =>
        Ok(await categoryService.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CategoryDto>> GetById(int id) =>
        Ok(await categoryService.GetByIdAsync(id));

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create(CategoryRequest request)
    {
        var category = await categoryService.CreateAsync(request);

        return CreatedAtAction(nameof(GetById), new { id = category.Id }, category);
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<CategoryDto>> Update(int id, CategoryRequest request) =>
        Ok(await categoryService.UpdateAsync(id, request));

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await categoryService.DeleteAsync(id);

        return NoContent();
    }
}
