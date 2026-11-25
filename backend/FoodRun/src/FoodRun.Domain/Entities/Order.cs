using FoodRun.Domain.Common;
using FoodRun.Domain.Enums;
using FoodRun.Domain.ValueObjects;

namespace FoodRun.Domain.Entities;

public class Order : BaseEntity
{
    public string OrderNumber { get; set; } = string.Empty;
    public Guid UserId { get; set; }
    public Guid RestaurantId { get; set; }
    public string RestaurantName { get; set; } = string.Empty;

    public decimal Subtotal { get; set; }
    public decimal DeliveryFee { get; set; }
    public decimal Discount { get; set; }
    public decimal Tax { get; set; }
    public decimal Total { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    public PaymentMethod PaymentMethod { get; set; } = PaymentMethod.CashOnDelivery;

    // Owned Value Objects (Snapshots)
    public ShippingAddress ShippingAddress { get; set; } = null!;
    public CourierInfo? Courier { get; set; }

    public DateTime? DeliveredAtUtc { get; set; }

    // Navigation collection
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}
