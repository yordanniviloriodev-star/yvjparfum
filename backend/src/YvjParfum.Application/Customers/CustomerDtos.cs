using System.ComponentModel.DataAnnotations;

namespace YvjParfum.Application.Customers;

public record CustomerDto(int Id, string Name, string? Phone, string? Email, bool HasPassword, bool HasGoogle, DateTime CreatedAt);

// Respuesta al entrar o registrarse. IsNew = true la primera vez (la web muestra el cupón de bienvenida).
public record CustomerAuthResponse(string Token, DateTime ExpiresAt, CustomerDto Customer, bool IsNew);

// Para la lista de clientes del panel.
public record CustomerAdminDto(int Id, string Name, string? Phone, string? Email, DateTime CreatedAt, DateTime? LastLoginAt, int FavoritesCount);

public record CustomerRegisterRequest(
    [Required(ErrorMessage = "Escribe tu nombre.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 100 caracteres.")]
    string Name,

    [Required(ErrorMessage = "Escribe tu número de celular.")]
    [StringLength(20, ErrorMessage = "El número es demasiado largo.")]
    string Phone,

    [Required(ErrorMessage = "Escribe una contraseña.")]
    [StringLength(100, MinimumLength = 6, ErrorMessage = "La contraseña debe tener al menos 6 caracteres.")]
    string Password);

public record CustomerLoginRequest(
    [Required(ErrorMessage = "Escribe tu número de celular.")]
    [StringLength(20, ErrorMessage = "El número es demasiado largo.")]
    string Phone,

    [Required(ErrorMessage = "Escribe tu contraseña.")]
    string Password);

// "credential" es el token que el botón de Google entrega a la web.
public record GoogleLoginRequest(
    [Required(ErrorMessage = "Falta la respuesta de Google.")]
    string Credential);

public record UpdateProfileRequest(
    [Required(ErrorMessage = "Escribe tu nombre.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "El nombre debe tener entre 2 y 100 caracteres.")]
    string Name,

    [EmailAddress(ErrorMessage = "El correo no es válido.")]
    [StringLength(200, ErrorMessage = "El correo es demasiado largo.")]
    string? Email,

    [StringLength(20, ErrorMessage = "El número es demasiado largo.")]
    string? Phone);

public record CartLineDto(int PerfumeId, int Quantity);

public record SaveCartRequest(
    [MaxLength(100, ErrorMessage = "El carrito tiene demasiados productos.")]
    List<CartLineDto> Items);

public record SaveFavoritesRequest(
    [MaxLength(300, ErrorMessage = "Tienes demasiados favoritos.")]
    List<int> PerfumeIds);
