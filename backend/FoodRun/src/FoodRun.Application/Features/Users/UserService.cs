using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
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
        return await _identityService.GetAllUsersAsync(cancellationToken);
    }

    public async Task<UserDto> GetByIdAsync(string id, CancellationToken cancellationToken = default)
    {
        EnsureSelfOrAdmin(id, "view");

        return await _identityService.GetUserByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"User with ID '{id}' was not found.");
    }

    public async Task<UserDto> UpdateAsync(string id, UpdateProfileRequest request, CancellationToken cancellationToken = default)
    {
        EnsureSelfOrAdmin(id, "edit");

        var existing = await _identityService.GetUserByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"User with ID '{id}' was not found.");

        var (success, error, updatedUser) = await _identityService.UpdateProfileAsync(
            existing.Id, request.FullName, request.Phone, request.AvatarUrl, cancellationToken);

        if (!success || updatedUser is null)
        {
            throw new InvalidOperationException(error ?? "Failed to update profile.");
        }

        return updatedUser;
    }

    public async Task<UserDto> UpdateRoleAsync(string id, UpdateUserRoleRequest request, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();

        if (string.Equals(currentUserId, id, StringComparison.OrdinalIgnoreCase) &&
            !request.Role.Trim().Equals(AppRoles.Admin, StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("You cannot remove your own administrator role.");
        }

        var existing = await _identityService.GetUserByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"User with ID '{id}' was not found.");

        var (success, error, updatedUser) = await _identityService.UpdateUserRoleAsync(existing.Id, request.Role, cancellationToken);
        if (!success || updatedUser is null)
        {
            throw new InvalidOperationException(error ?? "Failed to update user role.");
        }

        return updatedUser;
    }

    private void EnsureSelfOrAdmin(string targetUserId, string action)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);

        if (!isAdmin && !string.Equals(currentUserId, targetUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException($"You do not have permission to {action} this profile.");
        }
    }
}
