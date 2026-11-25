using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders.Dtos;

public record CreateOrderItemRequest(
    Guid FoodId,
    int Quantity
);

public record CreateOrderRequest(
    Guid RestaurantId,
    List<CreateOrderItemRequest> Items,
    ShippingAddressDto ShippingAddress,
    PaymentMethod PaymentMethod = PaymentMethod.CashOnDelivery,
    string? DeliveryNotes = null
);
