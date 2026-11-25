using FoodRun.Domain.Common;

namespace FoodRun.Domain.Entities;

public class Food : BaseEntity
{
    public Guid RestaurantId { get; set; }
    public Restaurant? Restaurant { get; set; }

    public Guid CategoryId { get; set; }
    public Category? Category { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public string? ImageUrl { get; set; }
    public decimal Rating { get; set; } = 0.0m;
    public int ReviewCount { get; set; } = 0;
    public string PreparationTime { get; set; } = "15-20 mins";
    public bool IsAvailable { get; set; } = true;
    public bool IsPopular { get; set; } = false;
    public string? Dietary { get; set; }
    public int? Calories { get; set; }
    public string? Ingredients { get; set; }
}
