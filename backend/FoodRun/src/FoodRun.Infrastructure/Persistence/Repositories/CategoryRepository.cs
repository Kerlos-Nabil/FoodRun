using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Domain.Entities;
using FoodRun.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Infrastructure.Persistence.Repositories;

public class CategoryRepository : GenericRepository<Category>, ICategoryRepository
{
    public CategoryRepository(ApplicationDbContext context) : base(context)
    {
    }

    public async Task<Category?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        return await _dbSet.AsNoTracking().FirstOrDefaultAsync(c => c.Slug == slug, cancellationToken);
    }
}
