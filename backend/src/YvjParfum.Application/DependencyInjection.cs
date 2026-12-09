using Microsoft.Extensions.DependencyInjection;
using YvjParfum.Application.Auth;
using YvjParfum.Application.Brands;
using YvjParfum.Application.Categories;
using YvjParfum.Application.Coupons;
using YvjParfum.Application.Customers;
using YvjParfum.Application.FragranceNotes;
using YvjParfum.Application.Orders;
using YvjParfum.Application.Payments;
using YvjParfum.Application.Perfumes;
using YvjParfum.Application.Reservations;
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
        services.AddScoped<CustomerAuthService>();
        services.AddScoped<CustomerService>();
        services.AddScoped<CouponService>();
        services.AddScoped<ReservationService>();
        services.AddScoped<OrderService>();
        services.AddScoped<PendingPaymentService>();

        return services;
    }
}
