using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Domain.Entities;

[Table("OrderItems")]
public class OrderItem
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    [Required]
    public int OrderId { get; set; }

    [ForeignKey(nameof(OrderId))]
    [InverseProperty(nameof(Entities.Order.Items))]
    public virtual Order? Order { get; set; }

    [Required]
    public int FoodId { get; set; }

    [ForeignKey(nameof(FoodId))]
    public virtual Food? Food { get; set; }

    [Required]
    [MaxLength(150)]
    public string FoodName { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? FoodImage { get; set; }

    [Precision(18, 2)]
    public decimal UnitPrice { get; set; }

    public int Quantity { get; set; }

    [Precision(18, 2)]
    public decimal TotalPrice { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }
}
