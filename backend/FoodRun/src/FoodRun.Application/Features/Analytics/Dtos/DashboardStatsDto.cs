namespace FoodRun.Application.Features.Analytics.Dtos;

public record DashboardStatsDto(
    decimal TotalRevenue,
    int TotalOrders,
    int PendingOrders,
    int ActiveCustomers,
    int TotalRestaurants
);
