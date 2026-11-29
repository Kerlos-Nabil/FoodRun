using FoodRun.Application.Features.Authentication.Dtos;

namespace FoodRun.Application.Features.Authentication;

public interface IAuthenticationService
{
    Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
    Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);
    Task<UserDto> GetCurrentUserAsync(CancellationToken cancellationToken = default);
}
