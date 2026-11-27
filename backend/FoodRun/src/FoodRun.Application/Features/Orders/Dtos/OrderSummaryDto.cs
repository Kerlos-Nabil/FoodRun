using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders.Dtos;

public record OrderSummaryDto(
    int Id,
    string OrderNumber,
    string UserId,
    int RestaurantId,
    string RestaurantName,
    decimal Total,
    int ItemCount,
    OrderStatus Status,
    PaymentMethod PaymentMethod,
    DateTime CreatedAt
);
