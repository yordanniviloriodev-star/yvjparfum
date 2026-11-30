using Microsoft.Extensions.DependencyInjection;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Brands;
using YvjParfum.Application.Categories;
using YvjParfum.Application.FragranceNotes;
using YvjParfum.Application.Perfumes;
using YvjParfum.Application.StockAlerts;

namespace YvjParfum.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<BrandService>();
        services.AddScoped<CategoryService>();
        services.AddScoped<FragranceNoteService>();
        services.AddScoped<PerfumeService>();
        services.AddScoped<StockAlertService>();
        services.AddScoped<AuthService>();

        return services;
    }
}
