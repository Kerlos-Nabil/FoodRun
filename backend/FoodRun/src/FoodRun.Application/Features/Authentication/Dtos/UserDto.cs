namespace FoodRun.Application.Features.Authentication.Dtos;

public record UserDto(
    string Id,
    string Email,
    string FullName,
    string? Phone,
    string? AvatarUrl,
    string Role,
    bool IsActive,
    DateTime CreatedAt
);
