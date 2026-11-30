using Microsoft.AspNetCore.Mvc;
using YvjParfum.Application.FragranceNotes;

namespace YvjParfum.Api.Controllers;

[ApiController]
[Route("api/fragrance-notes")]
public class FragranceNotesController(FragranceNoteService fragranceNoteService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<FragranceNoteDto>>> GetAll() =>
        Ok(await fragranceNoteService.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<FragranceNoteDto>> GetById(int id) =>
        Ok(await fragranceNoteService.GetByIdAsync(id));

    [HttpPost]
    public async Task<ActionResult<FragranceNoteDto>> Create(FragranceNoteRequest request)
    {
        var note = await fragranceNoteService.CreateAsync(request);

        return CreatedAtAction(nameof(GetById), new { id = note.Id }, note);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<FragranceNoteDto>> Update(int id, FragranceNoteRequest request) =>
        Ok(await fragranceNoteService.UpdateAsync(id, request));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await fragranceNoteService.DeleteAsync(id);

        return NoContent();
    }
}
