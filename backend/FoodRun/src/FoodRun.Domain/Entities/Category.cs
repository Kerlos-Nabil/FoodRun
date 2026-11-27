using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using FoodRun.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Domain.Entities;

[Table("Categories")]
[Index(nameof(Slug), IsUnique = true)]
public class Category : BaseEntity
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? Description { get; set; }

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    [MaxLength(100)]
    public string? Icon { get; set; }

    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation collection
    [InverseProperty(nameof(Food.Category))]
    public virtual ICollection<Food> Foods { get; set; } = new List<Food>();
}
