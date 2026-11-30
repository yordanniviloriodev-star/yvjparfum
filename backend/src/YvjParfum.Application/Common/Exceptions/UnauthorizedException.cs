namespace YvjParfum.Application.Common.Exceptions;

// Se lanza cuando las credenciales no son válidas. La API la convierte en un 401 Unauthorized.
public class UnauthorizedException(string message) : Exception(message);
