namespace FoodRun.Application.Features.Foods.Dtos;

public record UpdateFoodRequest(
    Guid RestaurantId,
    Guid CategoryId,
    string Name,
    string? Slug,
    string? Description,
    decimal Price,
    string? Image,
    string? PreparationTime,
    bool IsAvailable,
    bool IsPopular,
    string? Dietary,
    int? Calories,
    string? Ingredients
);
