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
                order.ShippingStreet,
                order.ShippingBuilding,
                order.ShippingApartment,
                order.ShippingCity,
                order.ShippingArea,
                order.ShippingPhone,
                order.ShippingDeliveryNotes
            ),
            !string.IsNullOrWhiteSpace(order.CourierName) || !string.IsNullOrWhiteSpace(order.CourierPhone) || !string.IsNullOrWhiteSpace(order.CourierId)
                ? new CourierInfoDto(order.CourierId, order.CourierName ?? string.Empty, order.CourierPhone ?? string.Empty, order.CourierVehicleType)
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
