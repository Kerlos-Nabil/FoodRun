namespace FoodRun.Application.Features.Authentication.Dtos;

public record AuthResponse(
    string Token,
    UserDto User
);
