using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using FoodRun.Domain.Enums;
using FoodRun.Domain.ValueObjects;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Domain.Entities;

[Table("Orders")]
[Index(nameof(OrderNumber), IsUnique = true)]
[Index(nameof(UserId))]
public class Order
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string OrderNumber { get; set; } = string.Empty;

    [Required]
    [MaxLength(450)]
    public string UserId { get; set; } = string.Empty;

    [Required]
    public int RestaurantId { get; set; }

    [ForeignKey(nameof(RestaurantId))]
    public virtual Restaurant? Restaurant { get; set; }

    [Required]
    [MaxLength(150)]
    public string RestaurantName { get; set; } = string.Empty;

    [Precision(18, 2)]
    public decimal Subtotal { get; set; }

    [Precision(18, 2)]
    public decimal DeliveryFee { get; set; }

    [Precision(18, 2)]
    public decimal Discount { get; set; }

    [Precision(18, 2)]
    public decimal Tax { get; set; }

    [Precision(18, 2)]
    public decimal Total { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    public PaymentMethod PaymentMethod { get; set; } = PaymentMethod.CashOnDelivery;

    // Owned Value Objects (Snapshots)
    public ShippingAddress ShippingAddress { get; set; } = null!;
    public CourierInfo? Courier { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }
    public DateTime? DeliveredAtUtc { get; set; }

    // Navigation collection
    [InverseProperty(nameof(OrderItem.Order))]
    public virtual ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}
