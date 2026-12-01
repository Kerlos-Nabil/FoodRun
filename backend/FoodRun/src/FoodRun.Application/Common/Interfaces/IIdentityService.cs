using FoodRun.Application.Features.Authentication.Dtos;

namespace FoodRun.Application.Common.Interfaces;

public interface IIdentityService
{
    Task<(bool Success, string? Error, UserDto? User, IList<string>? Roles)> AuthenticateAsync(
        string email, string password, CancellationToken cancellationToken = default);

    Task<(bool Success, string? Error, UserDto? User, IList<string>? Roles)> RegisterAsync(
        string email, string password, string fullName, string? phone = null, string? role = null, CancellationToken cancellationToken = default);

    Task<UserDto?> GetUserByIdAsync(string userId, CancellationToken cancellationToken = default);
    Task<IList<string>> GetUserRolesAsync(string userId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<UserDto>> GetAllUsersAsync(CancellationToken cancellationToken = default);
    Task<(bool Success, string? Error, UserDto? User)> UpdateProfileAsync(
        string userId, string fullName, string? phone, string? avatarUrl = null, CancellationToken cancellationToken = default);
    Task<(bool Success, string? Error, UserDto? User)> UpdateUserRoleAsync(
        string userId, string role, CancellationToken cancellationToken = default);
}
