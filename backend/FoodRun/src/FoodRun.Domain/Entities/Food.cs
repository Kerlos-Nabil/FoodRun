using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Domain.Entities;

[Table("Foods")]
[Index(nameof(RestaurantId), nameof(Slug), IsUnique = true)]
public class Food
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public int Id { get; set; }

    [Required]
    public int RestaurantId { get; set; }

    [ForeignKey(nameof(RestaurantId))]
    [InverseProperty(nameof(Entities.Restaurant.Foods))]
    public virtual Restaurant? Restaurant { get; set; }

    [Required]
    public int CategoryId { get; set; }

    [ForeignKey(nameof(CategoryId))]
    [InverseProperty(nameof(Entities.Category.Foods))]
    public virtual Category? Category { get; set; }

    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(180)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [Precision(18, 2)]
    public decimal Price { get; set; }

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    [Precision(3, 2)]
    public decimal Rating { get; set; } = 0.0m;
    public int ReviewCount { get; set; } = 0;

    [MaxLength(50)]
    public string PreparationTime { get; set; } = "15-20 mins";
    public bool IsAvailable { get; set; } = true;
    public bool IsPopular { get; set; } = false;

    [MaxLength(100)]
    public string? Dietary { get; set; }
    public int? Calories { get; set; }

    [MaxLength(1000)]
    public string? Ingredients { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }
}
