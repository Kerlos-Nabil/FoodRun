using System.Reflection;
using FluentValidation;
using FoodRun.Application.Features.Authentication;
using FoodRun.Application.Features.Categories;
using FoodRun.Application.Features.Foods;
using FoodRun.Application.Features.Orders;
using FoodRun.Application.Features.Restaurants;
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

        return services;
    }
}
