namespace FoodRun.Application.Features.Restaurants.Dtos;

public record RestaurantSummaryDto(
    Guid Id,
    string Name,
    string Slug,
    string? Description,
    string? Image,
    string Cuisine,
    decimal Rating,
    int ReviewCount,
    string DeliveryTime,
    decimal DeliveryFee,
    decimal MinimumOrder,
    bool IsOpen,
    bool IsFeatured,
    string? Badge,
    string Address,
    string Phone
);
