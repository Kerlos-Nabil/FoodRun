namespace FoodRun.Application.Features.Foods.Dtos;

public record FoodDto(
    int Id,
    int RestaurantId,
    int CategoryId,
    string Name,
    string Slug,
    string? Description,
    decimal Price,
    string? Image,
    decimal Rating,
    int ReviewCount,
    string PreparationTime,
    bool IsAvailable,
    bool IsPopular,
    string? Dietary,
    int? Calories,
    string? Ingredients,
    string? RestaurantName = null,
    string? CategoryName = null,
    string? CategorySlug = null
);
