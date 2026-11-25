using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Authentication.Dtos;

namespace FoodRun.Application.Features.Authentication;

public class AuthenticationService : IAuthenticationService
{
    private readonly IIdentityService _identityService;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;
    private readonly ICurrentUserService _currentUserService;

    public AuthenticationService(
        IIdentityService _identityService,
        IJwtTokenGenerator jwtTokenGenerator,
        ICurrentUserService currentUserService)
    {
        this._identityService = _identityService;
        _jwtTokenGenerator = jwtTokenGenerator;
        _currentUserService = currentUserService;
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var (success, error, user, roles) = await _identityService.AuthenticateAsync(
            request.Email, request.Password, cancellationToken);

        if (!success || user is null || roles is null)
        {
            throw new UnauthorizedException(error ?? "Invalid email or password.");
        }

        var token = _jwtTokenGenerator.GenerateToken(user, roles);
        return new AuthResponse(token, user);
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default)
    {
        var (success, error, user, roles) = await _identityService.RegisterAsync(
            request.Email,
            request.Password,
            request.FullName,
            request.Phone,
            AppRoles.Customer,
            cancellationToken);

        if (!success || user is null || roles is null)
        {
            throw new ValidationException(error ?? "Registration failed.");
        }

        var token = _jwtTokenGenerator.GenerateToken(user, roles);
        return new AuthResponse(token, user);
    }

    public async Task<UserDto> GetCurrentUserAsync(CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || _currentUserService.UserId is null)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var user = await _identityService.GetUserByIdAsync(_currentUserService.UserId.Value, cancellationToken);
        if (user is null)
        {
            throw new NotFoundException("User was not found.");
        }

        return user;
    }
}
