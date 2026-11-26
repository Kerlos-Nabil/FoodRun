namespace FoodRun.Application.Features.Foods.Dtos;

public record FoodDto(
    Guid Id,
    Guid RestaurantId,
    Guid CategoryId,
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
