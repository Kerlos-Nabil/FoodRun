namespace FoodRun.Application.Features.Categories.Dtos;

public record UpdateCategoryRequest(
    string Name,
    string? Slug,
    string? Description,
    string? Image,
    string? Icon,
    int DisplayOrder,
    bool IsActive
);
