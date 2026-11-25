using FoodRun.Application.Common.Models;

namespace FoodRun.Application.Features.Restaurants.Dtos;

public class RestaurantFilterParams : PaginationParams
{
    public string? Cuisine { get; set; }
    public string? Search { get; set; }
    public decimal? MinRating { get; set; }
    public bool? FeaturedOnly { get; set; }
    public bool? IsOpenOnly { get; set; }
}
