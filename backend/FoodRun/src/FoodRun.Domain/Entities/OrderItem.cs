using FoodRun.Domain.Common;

namespace FoodRun.Domain.Entities;

public class OrderItem : BaseEntity
{
    public Guid OrderId { get; set; }
    public Order? Order { get; set; }

    public Guid FoodId { get; set; }
    public string FoodName { get; set; } = string.Empty;
    public string? FoodImage { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public decimal TotalPrice { get; set; }
}
