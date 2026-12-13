namespace FoodRun.Application.Common.Interfaces;

public interface ICurrentUserService
{
    string? UserId { get; }
    IReadOnlyList<string> Roles { get; }
    bool IsAuthenticated { get; }

    string RequireUserId() =>
        IsAuthenticated && !string.IsNullOrWhiteSpace(UserId)
            ? UserId
            : throw new UnauthorizedAccessException("User is not authenticated.");
}
