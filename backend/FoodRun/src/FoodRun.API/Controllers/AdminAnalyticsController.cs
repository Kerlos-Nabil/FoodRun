using FoodRun.API.Contracts.Responses;
using FoodRun.Application.Common.Constants;
using FoodRun.Application.Features.Analytics;
using FoodRun.Application.Features.Analytics.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodRun.API.Controllers;

[Authorize(Roles = AppRoles.Admin)]
[Route("api/admin")]
public class AdminAnalyticsController : BaseApiController
{
    private readonly IAnalyticsService _analyticsService;

    public AdminAnalyticsController(IAnalyticsService analyticsService)
    {
        _analyticsService = analyticsService;
    }

    [HttpGet("dashboard-stats")]
    public async Task<ActionResult<ApiResponse<DashboardStatsDto>>> GetDashboardStats(CancellationToken cancellationToken = default)
    {
        var result = await _analyticsService.GetDashboardStatsAsync(cancellationToken);
        return Success(result);
    }
}
