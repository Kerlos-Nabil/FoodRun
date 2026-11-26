using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Application.Features.Analytics.Dtos;
using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Analytics;

public class AnalyticsService : IAnalyticsService
{
    private readonly IOrderRepository _orderRepository;
    private readonly IRestaurantRepository _restaurantRepository;
    private readonly IIdentityService _identityService;
    private readonly ICurrentUserService _currentUserService;

    public AnalyticsService(
        IOrderRepository orderRepository,
        IRestaurantRepository restaurantRepository,
        IIdentityService identityService,
        ICurrentUserService currentUserService)
    {
        _orderRepository = orderRepository;
        _restaurantRepository = restaurantRepository;
        _identityService = identityService;
        _currentUserService = currentUserService;
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync(CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        if (!_currentUserService.Roles.Contains(AppRoles.Admin))
        {
            throw new ForbiddenException("Only administrators can view dashboard analytics.");
        }

        var orders = await _orderRepository.GetAllWithItemsAsync(cancellationToken);
        var restaurants = await _restaurantRepository.ListAllAsync(cancellationToken);
        var users = await _identityService.GetAllUsersAsync(cancellationToken);

        var totalRevenue = orders
            .Where(o => o.Status != OrderStatus.Cancelled)
            .Sum(o => o.Total);

        var totalOrders = orders.Count;
        var pendingOrders = orders.Count(o => o.Status == OrderStatus.Pending);
        var totalRestaurants = restaurants.Count;
        var activeCustomers = users.Count(u => u.IsActive && string.Equals(u.Role, AppRoles.Customer, StringComparison.OrdinalIgnoreCase));

        return new DashboardStatsDto(
            totalRevenue,
            totalOrders,
            pendingOrders,
            activeCustomers,
            totalRestaurants
        );
    }
}
