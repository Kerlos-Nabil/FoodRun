using FoodRun.Application.Features.Restaurants.Dtos;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Mapping;

public static class RestaurantMappingExtensions
{
    public static RestaurantSummaryDto ToSummaryDto(this Restaurant restaurant)
    {
        return new RestaurantSummaryDto(
            restaurant.Id,
            restaurant.Name,
            restaurant.Slug,
            restaurant.Description,
            restaurant.ImageUrl,
            restaurant.Cuisine,
            restaurant.Rating,
            restaurant.ReviewCount,
            restaurant.DeliveryTime,
            restaurant.DeliveryFee,
            restaurant.MinimumOrder,
            restaurant.IsOpen,
            restaurant.IsFeatured,
            restaurant.Badge,
            restaurant.Address,
            restaurant.Phone
        );
    }

    public static RestaurantDto ToDto(this Restaurant restaurant)
    {
        var foods = restaurant.Foods?.Select(f => f.ToDto(restaurant.Name)).ToList() ?? [];

        return new RestaurantDto(
            restaurant.Id,
            restaurant.Name,
            restaurant.Slug,
            restaurant.Description,
            restaurant.ImageUrl,
            restaurant.Cuisine,
            restaurant.Rating,
            restaurant.ReviewCount,
            restaurant.DeliveryTime,
            restaurant.DeliveryFee,
            restaurant.MinimumOrder,
            restaurant.IsOpen,
            restaurant.IsFeatured,
            restaurant.Badge,
            restaurant.Address,
            restaurant.Phone,
            foods
        );
    }
}
