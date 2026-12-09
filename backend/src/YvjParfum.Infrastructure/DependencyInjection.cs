using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Brands;
using YvjParfum.Application.Categories;
using YvjParfum.Application.Coupons;
using YvjParfum.Application.Customers;
using YvjParfum.Application.FragranceNotes;
using YvjParfum.Application.Orders;
using YvjParfum.Application.Perfumes;
using YvjParfum.Application.Reservations;
using YvjParfum.Application.StockAlerts;
using YvjParfum.Infrastructure.Notifications;
using YvjParfum.Infrastructure.Persistence;
using YvjParfum.Infrastructure.Persistence.Repositories;
using YvjParfum.Infrastructure.Persistence.Seed;

namespace YvjParfum.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionString)
    {
        // EnableRetryOnFailure: si la base de datos de Azure está "dormida" (pausa automática) o hay un corte
        // de red de unos segundos, EF Core reintenta la consulta en vez de mostrar un error al cliente.
        services.AddDbContext<AppDbContext>(options =>
            options.UseSqlServer(connectionString, sql =>
                sql.EnableRetryOnFailure(maxRetryCount: 6, maxRetryDelay: TimeSpan.FromSeconds(10), errorNumbersToAdd: null)));

        // Cada contrato de Application se conecta con quien lo cumple aquí, en Infrastructure.
        services.AddScoped<IBrandRepository, BrandRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<IFragranceNoteRepository, FragranceNoteRepository>();
        services.AddScoped<IPerfumeRepository, PerfumeRepository>();
        services.AddScoped<IStockAlertRepository, StockAlertRepository>();
        services.AddScoped<IAdminUserRepository, AdminUserRepository>();
        services.AddScoped<ICustomerRepository, CustomerRepository>();
        services.AddScoped<ICouponRepository, CouponRepository>();
        services.AddScoped<IReservationRepository, ReservationRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IRestockNotifier, ManualRestockNotifier>();

        return services;
    }

    // Solo para desarrollo: aplica las migraciones pendientes y carga los datos de ejemplo.
    public static async Task InitializeDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await context.Database.MigrateAsync();
        await CatalogSeeder.SeedAsync(context);
    }
}
