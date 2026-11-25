using FoodRun.Domain.Entities;

namespace FoodRun.Application.Common.Interfaces.Repositories;

public interface IFoodRepository : IRepository<Food>
{
    Task<Food?> GetWithDetailsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Food>> GetByRestaurantIdAsync(Guid restaurantId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Food>> GetByCategoryIdAsync(Guid categoryId, CancellationToken cancellationToken = default);
}
