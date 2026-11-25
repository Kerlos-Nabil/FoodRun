namespace FoodRun.Infrastructure.Identity.Settings;

public class AdminSeedSettings
{
    public const string SectionName = "AdminSeed";

    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string FullName { get; set; } = "System Administrator";
    public string? Phone { get; set; } = "+1234567890";
}
