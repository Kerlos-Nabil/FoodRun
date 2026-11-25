using FoodRun.Domain.Common;

namespace FoodRun.Domain.Entities;

public class Restaurant : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ImageUrl { get; set; }
    public string Cuisine { get; set; } = string.Empty;
    public decimal Rating { get; set; } = 0.0m;
    public int ReviewCount { get; set; } = 0;
    public string DeliveryTime { get; set; } = "30-45 mins";
    public decimal DeliveryFee { get; set; } = 0.0m;
    public decimal MinimumOrder { get; set; } = 0.0m;
    public bool IsOpen { get; set; } = true;
    public bool IsFeatured { get; set; } = false;
    public string? Badge { get; set; }
    public string Address { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;

    // Navigation collection
    public ICollection<Food> Foods { get; set; } = new List<Food>();
}
