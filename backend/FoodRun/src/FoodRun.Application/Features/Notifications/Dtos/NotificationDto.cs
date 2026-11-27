namespace FoodRun.Application.Features.Notifications.Dtos;

public record NotificationDto(
    int Id,
    string UserId,
    string Title,
    string Message,
    string Type,
    bool IsRead,
    string? Link,
    DateTime CreatedAt
);
