using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Notifications.Dtos;
using FoodRun.Application.Mapping;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Features.Notifications;

public class NotificationService : INotificationService
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public NotificationService(IApplicationDbContext dbContext, ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    public async Task<IReadOnlyList<NotificationDto>> GetNotificationsAsync(
        string? userId,
        bool unreadOnly = false,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);
        var targetUserId = (isAdmin && !string.IsNullOrWhiteSpace(userId)) ? userId : currentUserId;

        var query = _dbContext.Notifications
            .AsNoTracking()
            .Where(n => n.UserId == targetUserId);

        if (unreadOnly)
        {
            query = query.Where(n => !n.IsRead);
        }

        var notifications = await query
            .OrderByDescending(n => n.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return notifications.Select(n => n.ToDto()).ToList();
    }

    public async Task<int> GetUnreadCountAsync(CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        return await _dbContext.Notifications
            .CountAsync(n => n.UserId == currentUserId && !n.IsRead, cancellationToken);
    }

    public async Task<NotificationDto> MarkAsReadAsync(int id, bool isRead = true, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var notification = await _dbContext.Notifications.FirstOrDefaultAsync(n => n.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Notification with ID '{id}' was not found.");

        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);
        if (!isAdmin && !string.Equals(notification.UserId, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException("You do not have permission to update this notification.");
        }

        notification.IsRead = isRead;
        await _dbContext.SaveChangesAsync(cancellationToken);

        return notification.ToDto();
    }

    public async Task MarkAllAsReadAsync(CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var unread = await _dbContext.Notifications
            .Where(n => n.UserId == currentUserId && !n.IsRead)
            .ToListAsync(cancellationToken);

        if (unread.Count == 0)
        {
            return;
        }

        foreach (var item in unread)
        {
            item.IsRead = true;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
