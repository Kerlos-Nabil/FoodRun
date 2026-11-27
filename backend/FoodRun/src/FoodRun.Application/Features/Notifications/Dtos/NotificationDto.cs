namespace FoodRun.Application.Features.Notifications.Dtos;

public record NotificationDto(
    Guid Id,
    string UserId,
    string Title,
    string Message,
    string Type,
    bool IsRead,
    string? Link,
    DateTime CreatedAt
);
