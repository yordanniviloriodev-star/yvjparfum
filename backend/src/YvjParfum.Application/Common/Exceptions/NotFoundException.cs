namespace YvjParfum.Application.Common.Exceptions;

// Se lanza cuando se busca algo que no existe. La API la convierte en un 404 Not Found.
public class NotFoundException(string resource, object id)
    : Exception($"{resource} con id '{id}' no existe.");
