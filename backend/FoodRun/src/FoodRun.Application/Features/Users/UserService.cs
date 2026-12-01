using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Authentication.Dtos;
using FoodRun.Application.Features.Users.Dtos;

namespace FoodRun.Application.Features.Users;

public class UserService : IUserService
{
    private readonly IIdentityService _identityService;
    private readonly ICurrentUserService _currentUserService;

    public UserService(
        IIdentityService identityService,
        ICurrentUserService currentUserService)
    {
        _identityService = identityService;
        _currentUserService = currentUserService;
    }

    public async Task<IReadOnlyList<UserDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated)
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        if (!_currentUserService.Roles.Contains(AppRoles.Admin))
        {
            throw new UnauthorizedAccessException("Only administrators can view the user directory.");
        }

        return await _identityService.GetAllUsersAsync(cancellationToken);
    }

    public async Task<UserDto> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);

        if (!isAdmin && !string.Equals(currentUserId, id, StringComparison.OrdinalIgnoreCase))
        {
            throw new UnauthorizedAccessException("You do not have permission to view this profile.");
        }

        var user = await _identityService.GetUserByIdAsync(id, cancellationToken);
        if (user is null)
        {
            throw new KeyNotFoundException($"User with ID '{id}' was not found.");
        }

        return user;
    }

    public async Task<UserDto> UpdateAsync(string id, UpdateProfileRequest request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);

        if (!isAdmin && !string.Equals(currentUserId, id, StringComparison.OrdinalIgnoreCase))
        {
            throw new UnauthorizedAccessException("You do not have permission to edit this profile.");
        }

        var (success, error, updatedUser) = await _identityService.UpdateProfileAsync(
            id, request.FullName, request.Phone, request.AvatarUrl, cancellationToken);

        if (!success || updatedUser is null)
        {
            throw new InvalidOperationException(error ?? "Failed to update profile.");
        }

        return updatedUser;
    }

    public async Task<UserDto> UpdateRoleAsync(string id, UpdateUserRoleRequest request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        if (!_currentUserService.Roles.Contains(AppRoles.Admin))
        {
            throw new UnauthorizedAccessException("Only administrators can change user roles.");
        }

        if (string.Equals(_currentUserService.UserId, id, StringComparison.OrdinalIgnoreCase) &&
            !request.Role.Trim().Equals(AppRoles.Admin, StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("You cannot remove your own administrator role.");
        }

        var existing = await _identityService.GetUserByIdAsync(id, cancellationToken);
        if (existing is null)
        {
            throw new KeyNotFoundException($"User with ID '{id}' was not found.");
        }

        var (success, error, updatedUser) = await _identityService.UpdateUserRoleAsync(id, request.Role, cancellationToken);
        if (!success || updatedUser is null)
        {
            throw new InvalidOperationException(error ?? "Failed to update user role.");
        }

        return updatedUser;
    }
}
