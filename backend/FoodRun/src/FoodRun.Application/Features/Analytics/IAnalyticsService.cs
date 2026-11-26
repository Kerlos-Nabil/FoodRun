using FoodRun.Application.Features.Analytics.Dtos;

namespace FoodRun.Application.Features.Analytics;

public interface IAnalyticsService
{
    Task<DashboardStatsDto> GetDashboardStatsAsync(CancellationToken cancellationToken = default);
}
