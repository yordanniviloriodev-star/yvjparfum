namespace YvjParfum.Application.Common.Exceptions;

// Se lanza cuando la operación choca con datos que ya existen. La API la convierte en un 409 Conflict.
public class ConflictException(string message) : Exception(message);
