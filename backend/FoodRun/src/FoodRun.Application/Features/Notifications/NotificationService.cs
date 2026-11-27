using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Application.Features.Notifications.Dtos;
using FoodRun.Application.Mapping;

namespace FoodRun.Application.Features.Notifications;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notificationRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;

    public NotificationService(
        INotificationRepository notificationRepository,
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUserService)
    {
        _notificationRepository = notificationRepository;
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<IReadOnlyList<NotificationDto>> GetNotificationsAsync(
        string? userId,
        bool unreadOnly = false,
        CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);
        var targetUserId = (isAdmin && !string.IsNullOrWhiteSpace(userId)) ? userId : currentUserId;

        var notifications = await _notificationRepository.GetByUserIdAsync(targetUserId, cancellationToken);
        if (unreadOnly)
        {
            notifications = notifications.Where(n => !n.IsRead).ToList();
        }

        return notifications.Select(n => n.ToDto()).ToList();
    }

    public async Task<int> GetUnreadCountAsync(CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        return await _notificationRepository.GetUnreadCountByUserIdAsync(_currentUserService.UserId, cancellationToken);
    }

    public async Task<NotificationDto> MarkAsReadAsync(Guid id, bool isRead = true, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var notification = await _notificationRepository.GetByIdAsync(id, cancellationToken);
        if (notification is null)
        {
            throw new NotFoundException($"Notification with ID '{id}' was not found.");
        }

        var currentUserId = _currentUserService.UserId;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);

        if (!isAdmin && !string.Equals(notification.UserId, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException("You do not have permission to update this notification.");
        }

        notification.IsRead = isRead;
        await _notificationRepository.UpdateAsync(notification, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return notification.ToDto();
    }

    public async Task MarkAllAsReadAsync(CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;
        var notifications = await _notificationRepository.GetByUserIdAsync(currentUserId, cancellationToken);
        var unread = notifications.Where(n => !n.IsRead).ToList();

        foreach (var n in unread)
        {
            n.IsRead = true;
            await _notificationRepository.UpdateAsync(n, cancellationToken);
        }

        if (unread.Any())
        {
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }
    }
}
