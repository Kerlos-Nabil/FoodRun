using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Helpers;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Restaurants.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Features.Restaurants;

public class RestaurantService : IRestaurantService
{
    private readonly IApplicationDbContext _dbContext;

    public RestaurantService(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResult<RestaurantSummaryDto>> GetAllAsync(
        RestaurantFilterParams filterParams,
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Restaurants.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(filterParams.Cuisine))
        {
            var cuisine = filterParams.Cuisine.Trim().ToLower();
            query = query.Where(r => r.Cuisine.ToLower() == cuisine);
        }

        if (!string.IsNullOrWhiteSpace(filterParams.Search))
        {
            var search = filterParams.Search.Trim();
            query = query.Where(r => r.Name.Contains(search) ||
                                     (r.Description != null && r.Description.Contains(search)));
        }

        if (filterParams.MinRating.HasValue)
        {
            query = query.Where(r => r.Rating >= filterParams.MinRating.Value);
        }

        if (filterParams.FeaturedOnly == true)
        {
            query = query.Where(r => r.IsFeatured);
        }

        if (filterParams.IsOpenOnly == true)
        {
            query = query.Where(r => r.IsOpen);
        }

        var pageNumber = Math.Max(1, filterParams.PageNumber);
        var pageSize = Math.Clamp(filterParams.PageSize, 1, 100);

        var totalCount = await query.CountAsync(cancellationToken);
        var restaurants = await query
            .OrderByDescending(r => r.Rating)
            .ThenBy(r => r.Name)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<RestaurantSummaryDto>(
            restaurants.Select(r => r.ToSummaryDto()).ToList(),
            totalCount,
            pageNumber,
            pageSize);
    }

    public async Task<RestaurantDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var restaurant = await _dbContext.Restaurants
            .AsNoTracking()
            .Include(r => r.Foods)
            .ThenInclude(f => f.Category)
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Restaurant with ID '{id}' was not found.");

        return restaurant.ToDto();
    }

    public async Task<RestaurantDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var normalized = slug.Trim().ToLower();
        var restaurant = await _dbContext.Restaurants
            .AsNoTracking()
            .Include(r => r.Foods)
            .ThenInclude(f => f.Category)
            .FirstOrDefaultAsync(r => r.Slug.ToLower() == normalized, cancellationToken)
            ?? throw new NotFoundException($"Restaurant with slug '{slug}' was not found.");

        return restaurant.ToDto();
    }

    public async Task<RestaurantDto> CreateAsync(CreateRestaurantRequest request, CancellationToken cancellationToken = default)
    {
        var slug = SlugHelper.Slugify(string.IsNullOrWhiteSpace(request.Slug) ? request.Name : request.Slug, "restaurant");

        if (await _dbContext.Restaurants.AnyAsync(r => r.Slug == slug, cancellationToken))
        {
            slug = $"{slug}-{Guid.NewGuid().ToString()[..6]}";
        }

        var restaurant = new Restaurant
        {
            Name = request.Name.Trim(),
            Slug = slug,
            Description = request.Description?.Trim(),
            ImageUrl = request.Image,
            Cuisine = request.Cuisine.Trim(),
            DeliveryTime = request.DeliveryTime.Trim(),
            DeliveryFee = request.DeliveryFee,
            MinimumOrder = request.MinimumOrder,
            Badge = request.Badge?.Trim(),
            Address = request.Address.Trim(),
            Phone = request.Phone.Trim(),
            IsFeatured = request.IsFeatured,
            IsOpen = request.IsOpen,
            Rating = 0.0m,
            ReviewCount = 0
        };

        _dbContext.Restaurants.Add(restaurant);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return restaurant.ToDto();
    }

    public async Task<RestaurantDto> UpdateAsync(int id, UpdateRestaurantRequest request, CancellationToken cancellationToken = default)
    {
        var restaurant = await _dbContext.Restaurants
            .Include(r => r.Foods)
            .ThenInclude(f => f.Category)
            .FirstOrDefaultAsync(r => r.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Restaurant with ID '{id}' was not found.");

        var slug = SlugHelper.Slugify(string.IsNullOrWhiteSpace(request.Slug) ? request.Name : request.Slug, "restaurant");
        if (slug != restaurant.Slug)
        {
            if (await _dbContext.Restaurants.AnyAsync(r => r.Slug == slug && r.Id != id, cancellationToken))
            {
                throw new ConflictException($"Restaurant with slug '{slug}' already exists.");
            }
            restaurant.Slug = slug;
        }

        restaurant.Name = request.Name.Trim();
        restaurant.Description = request.Description?.Trim();
        restaurant.ImageUrl = request.Image;
        restaurant.Cuisine = request.Cuisine.Trim();
        restaurant.DeliveryTime = request.DeliveryTime.Trim();
        restaurant.DeliveryFee = request.DeliveryFee;
        restaurant.MinimumOrder = request.MinimumOrder;
        restaurant.Badge = request.Badge?.Trim();
        restaurant.Address = request.Address.Trim();
        restaurant.Phone = request.Phone.Trim();
        restaurant.IsFeatured = request.IsFeatured;
        restaurant.IsOpen = request.IsOpen;

        await _dbContext.SaveChangesAsync(cancellationToken);

        return restaurant.ToDto();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var restaurant = await _dbContext.Restaurants.FirstOrDefaultAsync(r => r.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Restaurant with ID '{id}' was not found.");

        if (await _dbContext.Orders.AnyAsync(o => o.RestaurantId == id, cancellationToken))
        {
            throw new ConflictException($"Cannot delete restaurant '{restaurant.Name}' because existing orders reference it.");
        }

        _dbContext.Restaurants.Remove(restaurant);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
