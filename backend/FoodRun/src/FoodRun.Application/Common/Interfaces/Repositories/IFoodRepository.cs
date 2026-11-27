using FoodRun.Domain.Entities;

namespace FoodRun.Application.Common.Interfaces.Repositories;

public interface IFoodRepository : IRepository<Food>
{
    Task<Food?> GetWithDetailsAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Food>> GetByRestaurantIdAsync(int restaurantId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Food>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default);
}
