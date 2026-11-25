using FoodRun.Application.Common.Constants;
using FoodRun.Infrastructure.Identity.Models;
using FoodRun.Infrastructure.Identity.Settings;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace FoodRun.Infrastructure.Identity.DataSeed;

public class IdentityDataSeeder
{
    private readonly RoleManager<IdentityRole<Guid>> _roleManager;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly AdminSeedSettings _adminSettings;
    private readonly ILogger<IdentityDataSeeder> _logger;

    public IdentityDataSeeder(
        RoleManager<IdentityRole<Guid>> roleManager,
        UserManager<ApplicationUser> userManager,
        IOptions<AdminSeedSettings> adminOptions,
        ILogger<IdentityDataSeeder> logger)
    {
        _roleManager = roleManager;
        _userManager = userManager;
        _adminSettings = adminOptions.Value;
        _logger = logger;
    }

    public async Task SeedAsync()
    {
        // 1. Seed Roles
        foreach (var role in AppRoles.All)
        {
            if (!await _roleManager.RoleExistsAsync(role))
            {
                await _roleManager.CreateAsync(new IdentityRole<Guid>(role));
                _logger.LogInformation("Role '{Role}' was seeded successfully.", role);
            }
        }

        // 2. Seed Default Administrator if credentials provided via configuration/env
        if (string.IsNullOrWhiteSpace(_adminSettings.Email) || string.IsNullOrWhiteSpace(_adminSettings.Password))
        {
            _logger.LogInformation("Admin seed credentials not configured. Skipping default admin seeding.");
            return;
        }

        var existingAdmin = await _userManager.FindByEmailAsync(_adminSettings.Email);
        if (existingAdmin is null)
        {
            var adminUser = new ApplicationUser
            {
                Id = Guid.NewGuid(),
                UserName = _adminSettings.Email,
                Email = _adminSettings.Email,
                FullName = _adminSettings.FullName,
                PhoneNumber = _adminSettings.Phone,
                EmailConfirmed = true,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };

            var result = await _userManager.CreateAsync(adminUser, _adminSettings.Password);
            if (result.Succeeded)
            {
                await _userManager.AddToRoleAsync(adminUser, AppRoles.Admin);
                _logger.LogInformation("Administrator '{Email}' seeded successfully.", _adminSettings.Email);
            }
            else
            {
                _logger.LogError("Failed to seed administrator: {Errors}",
                    string.Join("; ", result.Errors.Select(e => e.Description)));
            }
        }
    }
}
