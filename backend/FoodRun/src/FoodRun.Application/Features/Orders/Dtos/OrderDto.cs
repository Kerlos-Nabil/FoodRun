using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders.Dtos;

public record OrderDto(
    Guid Id,
    string OrderNumber,
    string UserId,
    Guid RestaurantId,
    string RestaurantName,
    decimal Subtotal,
    decimal DeliveryFee,
    decimal Discount,
    decimal Tax,
    decimal Total,
    OrderStatus Status,
    PaymentMethod PaymentMethod,
    ShippingAddressDto ShippingAddress,
    CourierInfoDto? Courier,
    DateTime CreatedAt,
    DateTime? DeliveredAt,
    IReadOnlyList<OrderItemDto> Items
);
