namespace FoodRun.Application.Common.Interfaces;

public interface ICurrentUserService
{
    string? UserId { get; }
    string? UserEmail { get; }
    IReadOnlyList<string> Roles { get; }
    bool IsAuthenticated { get; }
}
