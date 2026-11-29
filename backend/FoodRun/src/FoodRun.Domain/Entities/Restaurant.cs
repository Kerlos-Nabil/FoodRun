using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Domain.Entities;

[Table("Restaurants")]
[Index(nameof(Slug), IsUnique = true)]
public class Restaurant
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(180)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    [Required]
    [MaxLength(100)]
    public string Cuisine { get; set; } = string.Empty;

    [Precision(3, 2)]
    public decimal Rating { get; set; } = 0.0m;
    public int ReviewCount { get; set; } = 0;

    [MaxLength(50)]
    public string DeliveryTime { get; set; } = "30-45 mins";

    [Precision(18, 2)]
    public decimal DeliveryFee { get; set; } = 0.0m;

    [Precision(18, 2)]
    public decimal MinimumOrder { get; set; } = 0.0m;

    public bool IsOpen { get; set; } = true;
    public bool IsFeatured { get; set; } = false;

    [MaxLength(50)]
    public string? Badge { get; set; }

    [Required]
    [MaxLength(300)]
    public string Address { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Phone { get; set; } = string.Empty;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }

    // Navigation collection
    [InverseProperty(nameof(Food.Restaurant))]
    public virtual ICollection<Food> Foods { get; set; } = new List<Food>();
}
