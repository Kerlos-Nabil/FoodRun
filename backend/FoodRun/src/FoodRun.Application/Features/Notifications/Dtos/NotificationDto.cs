namespace FoodRun.Application.Features.Notifications.Dtos;

public record NotificationDto(
    Guid Id,
    Guid UserId,
    string Title,
    string Message,
    string Type,
    bool IsRead,
    string? Link,
    DateTime CreatedAt
);
