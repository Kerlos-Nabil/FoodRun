using System.Reflection;
using FluentValidation;
using FoodRun.Application.Features.Addresses;
using FoodRun.Application.Features.Analytics;
using FoodRun.Application.Features.Authentication;
using FoodRun.Application.Features.Categories;
using FoodRun.Application.Features.Foods;
using FoodRun.Application.Features.Notifications;
using FoodRun.Application.Features.Orders;
using FoodRun.Application.Features.Restaurants;
using FoodRun.Application.Features.Users;
using Microsoft.Extensions.DependencyInjection;

namespace FoodRun.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        // FluentValidation validators registration
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());

        // Application Services registration
        services.AddScoped<IAuthenticationService, AuthenticationService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<IRestaurantService, RestaurantService>();
        services.AddScoped<IFoodService, FoodService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<IAddressService, AddressService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IAnalyticsService, AnalyticsService>();

        return services;
    }
}
