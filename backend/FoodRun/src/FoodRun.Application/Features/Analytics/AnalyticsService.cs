using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Analytics.Dtos;
using FoodRun.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Features.Analytics;

public class AnalyticsService : IAnalyticsService
{
    private readonly IApplicationDbContext _dbContext;
    private readonly IIdentityService _identityService;

    public AnalyticsService(IApplicationDbContext dbContext, IIdentityService identityService)
    {
        _dbContext = dbContext;
        _identityService = identityService;
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync(CancellationToken cancellationToken = default)
    {
        var totalRevenue = await _dbContext.Orders
            .Where(o => o.Status != OrderStatus.Cancelled)
            .SumAsync(o => (decimal?)o.Total, cancellationToken) ?? 0m;

        var totalOrders = await _dbContext.Orders.CountAsync(cancellationToken);
        var pendingOrders = await _dbContext.Orders.CountAsync(o => o.Status == OrderStatus.Pending, cancellationToken);
        var totalRestaurants = await _dbContext.Restaurants.CountAsync(cancellationToken);
        var activeCustomers = await _identityService.GetActiveCustomerCountAsync(cancellationToken);

        return new DashboardStatsDto(
            totalRevenue,
            totalOrders,
            pendingOrders,
            activeCustomers,
            totalRestaurants
        );
    }
}
