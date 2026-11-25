using FoodRun.Application.Features.Categories.Dtos;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Mapping;

public static class CategoryMappingExtensions
{
    public static CategoryDto ToDto(this Category category, int count = 0)
    {
        return new CategoryDto(
            category.Id,
            category.Name,
            category.Slug,
            category.Description,
            category.ImageUrl,
            category.Icon,
            count > 0 ? count : (category.Foods?.Count ?? 0),
            category.DisplayOrder,
            category.IsActive
        );
    }
}
