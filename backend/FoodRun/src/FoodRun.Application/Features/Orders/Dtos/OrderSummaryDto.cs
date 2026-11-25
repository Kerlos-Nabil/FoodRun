using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders.Dtos;

public record OrderSummaryDto(
    Guid Id,
    string OrderNumber,
    Guid UserId,
    Guid RestaurantId,
    string RestaurantName,
    decimal Total,
    int ItemCount,
    OrderStatus Status,
    PaymentMethod PaymentMethod,
    DateTime CreatedAt
);
