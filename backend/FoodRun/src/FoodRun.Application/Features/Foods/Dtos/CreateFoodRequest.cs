namespace FoodRun.Application.Features.Foods.Dtos;

public record CreateFoodRequest(
    int RestaurantId,
    int CategoryId,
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
