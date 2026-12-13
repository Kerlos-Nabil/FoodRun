using FoodRun.Application.Features.Foods.Dtos;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Mapping;

public static class FoodMappingExtensions
{
    public static FoodDto ToDto(this Food food, string? restaurantNameOverride = null)
    {
        return new FoodDto(
            food.Id,
            food.RestaurantId,
            food.CategoryId,
            food.Name,
            food.Slug,
            food.Description,
            food.Price,
            food.ImageUrl,
            food.Rating,
            food.ReviewCount,
            food.PreparationTime,
            food.IsAvailable,
            food.IsPopular,
            food.Dietary,
            food.Calories,
            food.Ingredients,
            food.Restaurant?.Name ?? restaurantNameOverride,
            food.Category?.Name,
            food.Category?.Slug
        );
    }
}
