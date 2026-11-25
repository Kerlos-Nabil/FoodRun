namespace FoodRun.Application.Features.Foods.Dtos;

public record CreateFoodRequest(
    Guid RestaurantId,
    Guid CategoryId,
    string Name,
    string? Slug,
    string? Description,
    decimal Price,
    string? Image,
    string? PreparationTime,
    bool IsAvailable = true,
    bool IsPopular = false,
    string? Dietary = null,
    int? Calories = null,
    string? Ingredients = null
);
