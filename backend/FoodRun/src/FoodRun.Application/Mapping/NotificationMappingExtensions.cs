using FoodRun.Application.Features.Notifications.Dtos;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Mapping;

public static class NotificationMappingExtensions
{
    public static NotificationDto ToDto(this Notification notification)
    {
        return new NotificationDto(
            notification.Id,
            notification.UserId,
            notification.Title,
            notification.Message,
            notification.Type,
            notification.IsRead,
            notification.Link,
            notification.CreatedAtUtc
        );
    }
}
