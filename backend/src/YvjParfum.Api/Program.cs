using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using YvjParfum.Api.Auth;
using YvjParfum.Api.Middleware;
using YvjParfum.Api.Services;
using YvjParfum.Application;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Common.Interfaces;
using YvjParfum.Application.Customers;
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
// Fotos del panel: en la nube van a Azure Blob Storage (si configuraste Storage:AzureBlob:ConnectionString);
// en tu PC se guardan en la carpeta wwwroot/uploads.
if (!string.IsNullOrWhiteSpace(builder.Configuration["Storage:AzureBlob:ConnectionString"]))
    builder.Services.AddScoped<IImageStorage, AzureBlobImageStorage>();
else
    builder.Services.AddScoped<IImageStorage, LocalImageStorage>();
builder.Services.AddScoped<IGoogleTokenValidator, GoogleTokenValidator>();

// Termina las ofertas vencidas automáticamente.
builder.Services.AddHostedService<OfferExpirationService>();

// Recordatorios de pagos sin confirmar (por correo, si configuras la sección "Email").
builder.Services.AddScoped<IAdminNotifier, SmtpAdminNotifier>();
builder.Services.AddHostedService<PaymentReminderService>();

// Autenticación: la API acepta tokens JWT firmados con nuestra clave.
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // Deja los nombres de los datos del token tal cual ("sub", "role") en vez de traducirlos a nombres largos.
        options.MapInboundClaims = false;

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = jwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(1),
            // Con esto, [Authorize(Roles = "Admin")] lee el rol desde "role".
            RoleClaimType = "role",
            NameClaimType = "sub"
        };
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

// Aplica las migraciones pendientes y, si la base de datos está vacía, carga el catálogo.
// En producción también (así el primer despliegue deja la base lista). Para desactivarlo:
// variable de entorno Database__MigrateOnStartup=false.
if (app.Environment.IsDevelopment() || app.Configuration.GetValue("Database:MigrateOnStartup", true))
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

// En la nube, la API está detrás de un "proxy" que atiende el HTTPS. Estas cabeceras le dicen
// a la API la dirección y el protocolo reales del visitante.
var forwarded = new ForwardedHeadersOptions { ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto };
forwarded.KnownIPNetworks.Clear();
forwarded.KnownProxies.Clear();
app.UseForwardedHeaders(forwarded);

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

// Para que el hosting compruebe que la API está viva: GET /health → "ok".
app.MapGet("/health", () => Results.Text("ok"));

app.Run();
