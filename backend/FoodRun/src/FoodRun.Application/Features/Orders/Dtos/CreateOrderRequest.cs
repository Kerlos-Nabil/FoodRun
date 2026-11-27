using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders.Dtos;

public record CreateOrderItemRequest(
    int FoodId,
    int Quantity
);

public record CreateOrderRequest(
    int RestaurantId,
    List<CreateOrderItemRequest> Items,
    ShippingAddressDto ShippingAddress,
    PaymentMethod PaymentMethod = PaymentMethod.CashOnDelivery,
    string? DeliveryNotes = null
);
