namespace FoodRun.Application.Features.Users.Dtos;

public record UpdateProfileRequest(
    string FullName,
    string? Phone = null,
    string? AvatarUrl = null,
    string? DietaryNotes = null,
    string? PreferredCuisine = null
);
