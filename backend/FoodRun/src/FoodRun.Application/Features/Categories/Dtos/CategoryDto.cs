namespace FoodRun.Application.Features.Categories.Dtos;

public record CategoryDto(
    Guid Id,
    string Name,
    string Slug,
    string? Description,
    string? Image,
    string? Icon,
    int Count,
    int DisplayOrder,
    bool IsActive
);
