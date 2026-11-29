using FoodRun.Application.Features.Orders.Dtos;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Mapping;

public static class OrderMappingExtensions
{
    public static OrderDto ToDto(this Order order)
    {
        return new OrderDto(
            order.Id,
            order.OrderNumber,
            order.UserId,
            order.RestaurantId,
            order.RestaurantName,
            order.Subtotal,
            order.DeliveryFee,
            order.Discount,
            order.Tax,
            order.Total,
            order.Status,
            order.PaymentMethod,
            new ShippingAddressDto(
                order.ShippingAddress?.Street ?? string.Empty,
                order.ShippingAddress?.Building,
                order.ShippingAddress?.Apartment,
                order.ShippingAddress?.City ?? string.Empty,
                order.ShippingAddress?.Area,
                order.ShippingAddress?.Phone ?? string.Empty,
                order.ShippingAddress?.DeliveryNotes
            ),
            order.Courier != null
                ? new CourierInfoDto(order.Courier.CourierId, order.Courier.Name, order.Courier.Phone, order.Courier.VehicleType)
                : null,
            order.CreatedAtUtc,
            order.DeliveredAtUtc,
            order.Items?.Select(i => i.ToDto()).ToList() ?? []
        );
    }

    public static OrderItemDto ToDto(this OrderItem item)
    {
        return new OrderItemDto(
            item.Id,
            item.FoodId,
            item.FoodName,
            item.FoodImage,
            item.UnitPrice,
            item.Quantity,
            item.TotalPrice
        );
    }

    public static OrderSummaryDto ToSummaryDto(this Order order)
    {
        return new OrderSummaryDto(
            order.Id,
            order.OrderNumber,
            order.UserId,
            order.RestaurantId,
            order.RestaurantName,
            order.Total,
            order.Items?.Count ?? 0,
            order.Status,
            order.PaymentMethod,
            order.CreatedAtUtc
        );
    }
}
