using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Restaurants.Dtos;

namespace FoodRun.Application.Features.Restaurants;

public interface IRestaurantService
{
    Task<PagedResult<RestaurantSummaryDto>> GetAllAsync(RestaurantFilterParams filterParams, CancellationToken cancellationToken = default);
    Task<RestaurantDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<RestaurantDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<RestaurantDto> CreateAsync(CreateRestaurantRequest request, CancellationToken cancellationToken = default);
    Task<RestaurantDto> UpdateAsync(Guid id, UpdateRestaurantRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
