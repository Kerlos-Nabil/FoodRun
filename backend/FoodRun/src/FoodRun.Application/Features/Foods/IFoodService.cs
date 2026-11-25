using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Foods.Dtos;

namespace FoodRun.Application.Features.Foods;

public interface IFoodService
{
    Task<PagedResult<FoodDto>> GetAllAsync(FoodFilterParams filterParams, CancellationToken cancellationToken = default);
    Task<FoodDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<FoodDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<FoodDto> CreateAsync(CreateFoodRequest request, CancellationToken cancellationToken = default);
    Task<FoodDto> UpdateAsync(Guid id, UpdateFoodRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
