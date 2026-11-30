using System.Text.Json.Serialization;
using Scalar.AspNetCore;
using YvjParfum.Api.Middleware;
using YvjParfum.Application;
using YvjParfum.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// ---------- Servicios ----------

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("No se encontró la cadena de conexión 'DefaultConnection'.");

builder.Services.AddApplication();
builder.Services.AddInfrastructure(connectionString);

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

// ---------- Pipeline de cada petición ----------

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();

    await app.Services.InitializeDatabaseAsync();
}

app.UseHttpsRedirection();

app.UseCors("Web");

app.UseAuthorization();

app.MapControllers();

app.Run();
