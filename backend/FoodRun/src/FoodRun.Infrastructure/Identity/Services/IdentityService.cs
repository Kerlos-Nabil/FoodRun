using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Authentication.Dtos;
using FoodRun.Infrastructure.Identity.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Infrastructure.Identity.Services;

public class IdentityService : IIdentityService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;

    public IdentityService(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
    }

    public async Task<(bool Success, string? Error, UserDto? User, IList<string>? Roles)> AuthenticateAsync(
        string email, string password, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByEmailAsync(email);
        if (user is null)
        {
            return (false, "Invalid email or password.", null, null);
        }

        if (!user.IsActive)
        {
            return (false, "This account has been deactivated.", null, null);
        }

        var result = await _signInManager.CheckPasswordSignInAsync(user, password, lockoutOnFailure: false);
        if (!result.Succeeded)
        {
            return (false, "Invalid email or password.", null, null);
        }

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault()?.ToLowerInvariant() ?? "customer";
        var userDto = new UserDto(user.Id, user.Email!, user.FullName, user.PhoneNumber, user.AvatarUrl, primaryRole, user.IsActive, user.CreatedAtUtc);

        return (true, null, userDto, roles);
    }

    public async Task<(bool Success, string? Error, UserDto? User, IList<string>? Roles)> RegisterAsync(
        string email, string password, string fullName, string? phone = null, string? role = null, CancellationToken cancellationToken = default)
    {
        var existingUser = await _userManager.FindByEmailAsync(email);
        if (existingUser is not null)
        {
            return (false, "A user with this email address already exists.", null, null);
        }

        var user = new ApplicationUser
        {
            Id = Guid.NewGuid().ToString(),
            UserName = email,
            Email = email,
            FullName = fullName,
            PhoneNumber = phone,
            EmailConfirmed = true,
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow
        };

        var result = await _userManager.CreateAsync(user, password);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            return (false, errors, null, null);
        }

        var assignedRole = string.IsNullOrWhiteSpace(role) ? AppRoles.Customer : role;
        var roleResult = await _userManager.AddToRoleAsync(user, assignedRole);
        if (!roleResult.Succeeded)
        {
            var errors = string.Join("; ", roleResult.Errors.Select(e => e.Description));
            return (false, errors, null, null);
        }

        var roles = await _userManager.GetRolesAsync(user);
        var userDto = new UserDto(user.Id, user.Email!, user.FullName, user.PhoneNumber, user.AvatarUrl, assignedRole.ToLowerInvariant(), user.IsActive, user.CreatedAtUtc);

        return (true, null, userDto, roles);
    }

    public async Task<UserDto?> GetUserByIdAsync(string userId, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null) return null;

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault()?.ToLowerInvariant() ?? "customer";

        return new UserDto(user.Id, user.Email!, user.FullName, user.PhoneNumber, user.AvatarUrl, primaryRole, user.IsActive, user.CreatedAtUtc);
    }

    public async Task<int> GetActiveCustomerCountAsync(CancellationToken cancellationToken = default)
    {
        var customers = await _userManager.GetUsersInRoleAsync(AppRoles.Customer);
        return customers.Count(u => u.IsActive);
    }

    public async Task<IReadOnlyList<UserDto>> GetAllUsersAsync(CancellationToken cancellationToken = default)
    {
        var users = await _userManager.Users
            .OrderByDescending(u => u.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        var result = new List<UserDto>();
        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);
            var primaryRole = roles.FirstOrDefault()?.ToLowerInvariant() ?? "customer";
            result.Add(new UserDto(user.Id, user.Email!, user.FullName, user.PhoneNumber, user.AvatarUrl, primaryRole, user.IsActive, user.CreatedAtUtc));
        }

        return result;
    }

    public async Task<(bool Success, string? Error, UserDto? User)> UpdateProfileAsync(
        string userId, string fullName, string? phone, string? avatarUrl = null, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return (false, "User was not found.", null);
        }

        user.FullName = fullName;
        user.PhoneNumber = phone;
        if (avatarUrl is not null)
        {
            user.AvatarUrl = avatarUrl;
        }
        user.UpdatedAtUtc = DateTime.UtcNow;

        var result = await _userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            return (false, errors, null);
        }

        var roles = await _userManager.GetRolesAsync(user);
        var primaryRole = roles.FirstOrDefault()?.ToLowerInvariant() ?? "customer";
        var userDto = new UserDto(user.Id, user.Email!, user.FullName, user.PhoneNumber, user.AvatarUrl, primaryRole, user.IsActive, user.CreatedAtUtc);

        return (true, null, userDto);
    }

    public async Task<(bool Success, string? Error, UserDto? User)> UpdateUserRoleAsync(
        string userId, string role, CancellationToken cancellationToken = default)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return (false, "User was not found.", null);
        }

        var canonicalRole = AppRoles.All.FirstOrDefault(r => r.Equals(role.Trim(), StringComparison.OrdinalIgnoreCase));
        if (canonicalRole is null)
        {
            return (false, $"Invalid role '{role}'.", null);
        }

        var currentRoles = await _userManager.GetRolesAsync(user);
        if (currentRoles.Any())
        {
            var removeResult = await _userManager.RemoveFromRolesAsync(user, currentRoles);
            if (!removeResult.Succeeded)
            {
                return (false, string.Join("; ", removeResult.Errors.Select(e => e.Description)), null);
            }
        }

        var addResult = await _userManager.AddToRoleAsync(user, canonicalRole);
        if (!addResult.Succeeded)
        {
            return (false, string.Join("; ", addResult.Errors.Select(e => e.Description)), null);
        }

        user.UpdatedAtUtc = DateTime.UtcNow;
        await _userManager.UpdateAsync(user);

        var userDto = new UserDto(user.Id, user.Email!, user.FullName, user.PhoneNumber, user.AvatarUrl, canonicalRole.ToLowerInvariant(), user.IsActive, user.CreatedAtUtc);
        return (true, null, userDto);
    }
}
