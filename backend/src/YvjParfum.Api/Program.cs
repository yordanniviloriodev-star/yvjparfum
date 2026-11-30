using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using YvjParfum.Api.Auth;
using YvjParfum.Api.Middleware;
using YvjParfum.Api.Services;
using YvjParfum.Application;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Common.Interfaces;
using YvjParfum.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// ---------- Configuración obligatoria (falla rápido si falta) ----------

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("No se encontró la cadena de conexión 'DefaultConnection'.");

var jwtSection = builder.Configuration.GetSection("Jwt");
var jwt = jwtSection.Get<JwtOptions>() ?? new JwtOptions();

if (jwt.Key.Length < 32)
    throw new InvalidOperationException("Configura 'Jwt:Key' (mínimo 32 caracteres) con dotnet user-secrets.");

// ---------- Servicios ----------

builder.Services.AddApplication();
builder.Services.AddInfrastructure(connectionString);

builder.Services.Configure<JwtOptions>(jwtSection);
builder.Services.AddScoped<IPasswordHasher, AspNetPasswordHasher>();
builder.Services.AddScoped<ITokenGenerator, JwtTokenGenerator>();
builder.Services.AddScoped<IImageStorage, LocalImageStorage>();

// Autenticación: la API acepta tokens JWT firmados con nuestra clave.
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwt.Issuer,
        ValidateAudience = true,
        ValidAudience = jwt.Audience,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromMinutes(1)
    });

builder.Services.AddAuthorization();

// Los enums viajan como texto en el JSON ("Unisex" en vez de 3), más claro para la web y la app.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

// CORS: permite que la web (otro origen, por ejemplo http://localhost:3000) llame a esta API.
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddCors(options =>
    options.AddPolicy("Web", policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod()));

builder.Services.AddOpenApi();

var app = builder.Build();

// ---------- Preparación de la base de datos ----------

if (app.Environment.IsDevelopment())
    await app.Services.InitializeDatabaseAsync();

// Crea el primer administrador con Admin:Email y Admin:Password (User Secrets), si todavía no existe.
var adminEmail = app.Configuration["Admin:Email"];
var adminPassword = app.Configuration["Admin:Password"];

if (!string.IsNullOrWhiteSpace(adminEmail) && !string.IsNullOrWhiteSpace(adminPassword))
{
    using var scope = app.Services.CreateScope();
    var authService = scope.ServiceProvider.GetRequiredService<AuthService>();
    await authService.EnsureAdminAsync(adminEmail, adminPassword);
}

// ---------- Pipeline de cada petición ----------

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();

// Sirve las fotos subidas (carpeta wwwroot).
app.UseStaticFiles();

app.UseCors("Web");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
