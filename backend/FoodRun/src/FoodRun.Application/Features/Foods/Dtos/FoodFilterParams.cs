using FoodRun.Application.Common.Models;

namespace FoodRun.Application.Features.Foods.Dtos;

public class FoodFilterParams : PaginationParams
{
    public Guid? CategoryId { get; set; }
    public Guid? RestaurantId { get; set; }
    public string? Search { get; set; }
    public bool? PopularOnly { get; set; }
    public string? Dietary { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public bool? AvailableOnly { get; set; }
}
