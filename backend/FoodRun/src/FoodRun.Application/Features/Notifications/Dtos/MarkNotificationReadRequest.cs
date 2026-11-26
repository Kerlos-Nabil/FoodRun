namespace FoodRun.Application.Features.Notifications.Dtos;

public record MarkNotificationReadRequest(
    bool? IsRead = true
);
