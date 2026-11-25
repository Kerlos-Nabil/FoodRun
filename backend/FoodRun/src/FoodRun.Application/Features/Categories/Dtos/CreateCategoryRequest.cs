namespace FoodRun.Application.Features.Categories.Dtos;

public record CreateCategoryRequest(
    string Name,
    string? Slug,
    string? Description,
    string? Image,
    string? Icon,
    int DisplayOrder = 0
);
