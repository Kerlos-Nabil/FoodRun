namespace FoodRun.Infrastructure.Authentication;

public class JwtSettings
{
    public const string SectionName = "JwtSettings";

    public string Secret { get; set; } = string.Empty;
    public string Issuer { get; set; } = "FoodRun";
    public string Audience { get; set; } = "FoodRunClient";
    public int ExpiryInMinutes { get; set; } = 1440; // 24 hours
}
