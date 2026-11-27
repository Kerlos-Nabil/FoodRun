using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Domain.Entities;
using FoodRun.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Infrastructure.Persistence.Repositories;

public class RestaurantRepository : GenericRepository<Restaurant>, IRestaurantRepository
{
    public RestaurantRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<Restaurant?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        return await _dbSet.AsNoTracking().FirstOrDefaultAsync(r => r.Slug == slug, cancellationToken);
    }

    public async Task<Restaurant?> GetWithFoodsAsync(int id, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(r => r.Foods)
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
    }
}
