namespace FoodRun.Application.Features.Authentication.Dtos;

public record RegisterRequest(
    string Email,
    string Password,
    string FullName,
    string? Phone
);
