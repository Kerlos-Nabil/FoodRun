namespace FoodRun.Application.Features.Categories.Dtos;

public record CategoryDto(
    int Id,
    string Name,
    string Slug,
    string? Description,
    string? Image,
    string? Icon,
    int Count,
    int DisplayOrder,
    bool IsActive
);
