namespace YvjParfum.Application.Common.Models;

// Una "página" de resultados: los elementos más los datos para navegar entre páginas.
public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount)
{
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}
