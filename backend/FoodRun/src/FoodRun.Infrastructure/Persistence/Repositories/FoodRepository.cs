using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Domain.Entities;
using FoodRun.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Infrastructure.Persistence.Repositories;

public class FoodRepository : Repository<Food>, IFoodRepository
{
    public FoodRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<Food?> GetWithDetailsAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(f => f.Category)
            .Include(f => f.Restaurant)
            .FirstOrDefaultAsync(f => f.Id == id, cancellationToken);
    }

    public async Task<IReadOnlyList<Food>> GetByRestaurantIdAsync(Guid restaurantId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(f => f.RestaurantId == restaurantId)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Food>> GetByCategoryIdAsync(Guid categoryId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(f => f.CategoryId == categoryId)
            .ToListAsync(cancellationToken);
    }
}
