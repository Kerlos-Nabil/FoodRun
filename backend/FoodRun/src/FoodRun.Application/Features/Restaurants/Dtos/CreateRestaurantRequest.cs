namespace FoodRun.Application.Features.Restaurants.Dtos;

public record CreateRestaurantRequest(
    string Name,
    string? Slug,
    string? Description,
    string? Image,
    string Cuisine,
    string DeliveryTime,
    decimal DeliveryFee,
    decimal MinimumOrder,
    string? Badge,
    string Address,
    string Phone,
    bool IsFeatured = false,
    bool IsOpen = true
);
