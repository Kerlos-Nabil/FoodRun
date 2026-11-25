using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders.Dtos;

public record UpdateOrderStatusRequest(
    OrderStatus Status,
    CourierInfoDto? Courier = null
);
