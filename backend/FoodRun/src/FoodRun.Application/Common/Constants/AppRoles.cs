namespace FoodRun.Application.Common.Constants;

public static class AppRoles
{
    public const string Admin = "Admin";
    public const string Customer = "Customer";
    public const string Courier = "Courier";

    public static readonly IReadOnlyList<string> All = [Admin, Customer, Courier];
}
