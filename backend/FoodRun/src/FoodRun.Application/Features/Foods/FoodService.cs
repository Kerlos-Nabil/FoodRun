using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Helpers;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Foods.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Features.Foods;

public class FoodService : IFoodService
{
    private readonly IApplicationDbContext _dbContext;

    public FoodService(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResult<FoodDto>> GetAllAsync(
        FoodFilterParams filterParams,
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Foods
            .AsNoTracking()
            .Include(f => f.Restaurant)
            .Include(f => f.Category)
            .AsQueryable();

        if (filterParams.CategoryId.HasValue)
        {
            query = query.Where(f => f.CategoryId == filterParams.CategoryId.Value);
        }

        if (filterParams.RestaurantId.HasValue)
        {
            query = query.Where(f => f.RestaurantId == filterParams.RestaurantId.Value);
        }

        if (!string.IsNullOrWhiteSpace(filterParams.Search))
        {
            var search = filterParams.Search.Trim();
            query = query.Where(f => f.Name.Contains(search) ||
                                     (f.Description != null && f.Description.Contains(search)));
        }

        if (filterParams.PopularOnly == true)
        {
            query = query.Where(f => f.IsPopular);
        }

        if (filterParams.AvailableOnly == true)
        {
            query = query.Where(f => f.IsAvailable);
        }

        if (!string.IsNullOrWhiteSpace(filterParams.Dietary))
        {
            var dietary = filterParams.Dietary.Trim();
            query = query.Where(f => f.Dietary != null && f.Dietary.Contains(dietary));
        }

        if (filterParams.MinPrice.HasValue)
        {
            query = query.Where(f => f.Price >= filterParams.MinPrice.Value);
        }

        if (filterParams.MaxPrice.HasValue)
        {
            query = query.Where(f => f.Price <= filterParams.MaxPrice.Value);
        }

        var pageNumber = Math.Max(1, filterParams.PageNumber);
        var pageSize = Math.Clamp(filterParams.PageSize, 1, 100);

        var totalCount = await query.CountAsync(cancellationToken);
        var foods = await query
            .OrderByDescending(f => f.Rating)
            .ThenBy(f => f.Name)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<FoodDto>(
            foods.Select(f => f.ToDto()).ToList(),
            totalCount,
            pageNumber,
            pageSize);
    }

    public async Task<FoodDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var food = await _dbContext.Foods
            .AsNoTracking()
            .Include(f => f.Restaurant)
            .Include(f => f.Category)
            .FirstOrDefaultAsync(f => f.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Food with ID '{id}' was not found.");

        return food.ToDto();
    }

    public async Task<FoodDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var normalized = slug.Trim().ToLower();
        var food = await _dbContext.Foods
            .AsNoTracking()
            .Include(f => f.Restaurant)
            .Include(f => f.Category)
            .FirstOrDefaultAsync(f => f.Slug.ToLower() == normalized, cancellationToken)
            ?? throw new NotFoundException($"Food with slug '{slug}' was not found.");

        return food.ToDto();
    }

    public async Task<FoodDto> CreateAsync(CreateFoodRequest request, CancellationToken cancellationToken = default)
    {
        if (!await _dbContext.Restaurants.AnyAsync(r => r.Id == request.RestaurantId, cancellationToken))
        {
            throw new NotFoundException($"Restaurant with ID '{request.RestaurantId}' was not found.");
        }

        if (!await _dbContext.Categories.AnyAsync(c => c.Id == request.CategoryId, cancellationToken))
        {
            throw new NotFoundException($"Category with ID '{request.CategoryId}' was not found.");
        }

        var slug = SlugHelper.Slugify(string.IsNullOrWhiteSpace(request.Slug) ? request.Name : request.Slug, "food-item");
        if (await _dbContext.Foods.AnyAsync(f => f.RestaurantId == request.RestaurantId && f.Slug == slug, cancellationToken))
        {
            slug = $"{slug}-{Guid.NewGuid().ToString()[..6]}";
        }

        var food = new Food
        {
            RestaurantId = request.RestaurantId,
            CategoryId = request.CategoryId,
            Name = request.Name.Trim(),
            Slug = slug,
            Description = request.Description?.Trim(),
            Price = request.Price,
            ImageUrl = request.Image,
            PreparationTime = request.PreparationTime ?? "15-20 mins",
            IsAvailable = request.IsAvailable,
            IsPopular = request.IsPopular,
            Dietary = request.Dietary?.Trim(),
            Calories = request.Calories,
            Ingredients = request.Ingredients?.Trim(),
            Rating = 0.0m,
            ReviewCount = 0
        };

        _dbContext.Foods.Add(food);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(food.Id, cancellationToken);
    }

    public async Task<FoodDto> UpdateAsync(int id, UpdateFoodRequest request, CancellationToken cancellationToken = default)
    {
        var food = await _dbContext.Foods.FirstOrDefaultAsync(f => f.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Food with ID '{id}' was not found.");

        if (!await _dbContext.Restaurants.AnyAsync(r => r.Id == request.RestaurantId, cancellationToken))
        {
            throw new NotFoundException($"Restaurant with ID '{request.RestaurantId}' was not found.");
        }

        if (!await _dbContext.Categories.AnyAsync(c => c.Id == request.CategoryId, cancellationToken))
        {
            throw new NotFoundException($"Category with ID '{request.CategoryId}' was not found.");
        }

        var slug = SlugHelper.Slugify(string.IsNullOrWhiteSpace(request.Slug) ? request.Name : request.Slug, "food-item");
        if (slug != food.Slug || request.RestaurantId != food.RestaurantId)
        {
            if (await _dbContext.Foods.AnyAsync(
                f => f.RestaurantId == request.RestaurantId && f.Slug == slug && f.Id != id, cancellationToken))
            {
                throw new ConflictException($"Food with slug '{slug}' already exists for this restaurant.");
            }
            food.Slug = slug;
        }

        food.RestaurantId = request.RestaurantId;
        food.CategoryId = request.CategoryId;
        food.Name = request.Name.Trim();
        food.Description = request.Description?.Trim();
        food.Price = request.Price;
        food.ImageUrl = request.Image;
        food.PreparationTime = request.PreparationTime ?? food.PreparationTime;
        food.IsAvailable = request.IsAvailable;
        food.IsPopular = request.IsPopular;
        food.Dietary = request.Dietary?.Trim();
        food.Calories = request.Calories;
        food.Ingredients = request.Ingredients?.Trim();

        await _dbContext.SaveChangesAsync(cancellationToken);

        return await GetByIdAsync(food.Id, cancellationToken);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var food = await _dbContext.Foods.FirstOrDefaultAsync(f => f.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Food with ID '{id}' was not found.");

        if (await _dbContext.OrderItems.AnyAsync(oi => oi.FoodId == id, cancellationToken))
        {
            throw new ConflictException($"Cannot delete dish '{food.Name}' because existing orders reference it.");
        }

        _dbContext.Foods.Remove(food);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
