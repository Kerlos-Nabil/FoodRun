using FoodRun.Domain.Entities;

namespace FoodRun.Application.Common.Interfaces.Repositories;

public interface IRestaurantRepository : IRepository<Restaurant>
{
    Task<Restaurant?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<Restaurant?> GetWithFoodsAsync(int id, CancellationToken cancellationToken = default);
}
