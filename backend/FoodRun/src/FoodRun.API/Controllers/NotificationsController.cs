using FoodRun.API.Contracts.Responses;
using FoodRun.Application.Features.Notifications;
using FoodRun.Application.Features.Notifications.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodRun.API.Controllers;

[Authorize]
public class NotificationsController : BaseApiController
{
    private readonly INotificationService _notificationService;

    public NotificationsController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<NotificationDto>>>> Get(
        [FromQuery] string? userId,
        [FromQuery] bool unreadOnly = false,
        CancellationToken cancellationToken = default)
    {
        var result = await _notificationService.GetNotificationsAsync(userId, unreadOnly, cancellationToken);
        return Success(result);
    }

    [HttpGet("unread-count")]
    public async Task<ActionResult<ApiResponse<int>>> GetUnreadCount(CancellationToken cancellationToken = default)
    {
        var count = await _notificationService.GetUnreadCountAsync(cancellationToken);
        return Success(count);
    }

    [HttpPut("{id:int}/read")]
    public async Task<ActionResult<ApiResponse<NotificationDto>>> MarkAsRead(
        int id,
        [FromQuery] bool isRead = true,
        CancellationToken cancellationToken = default)
    {
        var result = await _notificationService.MarkAsReadAsync(id, isRead, cancellationToken);
        return Success(result);
    }

    [HttpPost("mark-all-read")]
    public async Task<ActionResult<ApiResponse<bool>>> MarkAllAsRead(CancellationToken cancellationToken = default)
    {
        await _notificationService.MarkAllAsReadAsync(cancellationToken);
        return Success(true);
    }
}
