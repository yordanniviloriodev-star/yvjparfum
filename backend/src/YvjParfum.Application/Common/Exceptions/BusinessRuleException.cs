namespace YvjParfum.Application.Common.Exceptions;

// Se lanza cuando los datos son válidos en forma pero rompen una regla del negocio. La API la convierte en un 400 Bad Request.
public class BusinessRuleException(string message) : Exception(message);
