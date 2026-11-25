using FoodRun.Domain.Entities;

namespace FoodRun.Application.Common.Interfaces.Repositories;

public interface IRestaurantRepository : IRepository<Restaurant>
{
    Task<Restaurant?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<Restaurant?> GetWithFoodsAsync(Guid id, CancellationToken cancellationToken = default);
}
