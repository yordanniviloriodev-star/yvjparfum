using YvjParfum.Application.Common.Exceptions;

namespace YvjParfum.Application.Customers;

// Deja cualquier forma de escribir un celular dominicano en 10 dígitos:
// "829-264-2947", "(829) 264 2947" y "+1 829 264 2947" quedan como "8292642947".
public static class PhoneNumber
{
    private static readonly string[] AreaCodes = ["809", "829", "849"];

    public static string Normalize(string phone)
    {
        var digits = new string(phone.Where(char.IsDigit).ToArray());

        if (digits.Length == 11 && digits.StartsWith('1'))
            digits = digits[1..];

        if (digits.Length != 10 || !AreaCodes.Contains(digits[..3]))
            throw new BusinessRuleException("Escribe un celular dominicano de 10 dígitos (809, 829 u 849).");

        return digits;
    }
}
