using System.Text.RegularExpressions;
using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Restaurants.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Features.Restaurants;

public class RestaurantService : IRestaurantService
{
    private readonly IRestaurantRepository _restaurantRepository;
    private readonly IUnitOfWork _unitOfWork;

    public RestaurantService(IRestaurantRepository restaurantRepository, IUnitOfWork unitOfWork)
    {
        _restaurantRepository = restaurantRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<PagedResult<RestaurantSummaryDto>> GetAllAsync(
        RestaurantFilterParams filterParams,
        CancellationToken cancellationToken = default)
    {
        var restaurants = await _restaurantRepository.ListAllAsync(cancellationToken);
        var query = restaurants.AsQueryable();

        if (!string.IsNullOrWhiteSpace(filterParams.Cuisine))
        {
            query = query.Where(r => r.Cuisine.Equals(filterParams.Cuisine, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(filterParams.Search))
        {
            var search = filterParams.Search.Trim();
            query = query.Where(r => r.Name.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                                     (!string.IsNullOrEmpty(r.Description) && r.Description.Contains(search, StringComparison.OrdinalIgnoreCase)));
        }

        if (filterParams.MinRating.HasValue)
        {
            query = query.Where(r => r.Rating >= filterParams.MinRating.Value);
        }

        if (filterParams.FeaturedOnly.HasValue && filterParams.FeaturedOnly.Value)
        {
            query = query.Where(r => r.IsFeatured);
        }

        if (filterParams.IsOpenOnly.HasValue && filterParams.IsOpenOnly.Value)
        {
            query = query.Where(r => r.IsOpen);
        }

        var totalCount = query.Count();
        var items = query
            .OrderByDescending(r => r.Rating)
            .ThenBy(r => r.Name)
            .Skip((filterParams.PageNumber - 1) * filterParams.PageSize)
            .Take(filterParams.PageSize)
            .Select(r => r.ToSummaryDto())
            .ToList();

        return new PagedResult<RestaurantSummaryDto>(items, totalCount, filterParams.PageNumber, filterParams.PageSize);
    }

    public async Task<RestaurantDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var restaurant = await _restaurantRepository.GetWithFoodsAsync(id, cancellationToken);
        if (restaurant is null)
        {
            throw new KeyNotFoundException($"Restaurant with ID '{id}' was not found.");
        }

        return restaurant.ToDto();
    }

    public async Task<RestaurantDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var restaurant = await _restaurantRepository.GetBySlugAsync(slug, cancellationToken);
        if (restaurant is null)
        {
            throw new KeyNotFoundException($"Restaurant with slug '{slug}' was not found.");
        }

        var withFoods = await _restaurantRepository.GetWithFoodsAsync(restaurant.Id, cancellationToken);
        return (withFoods ?? restaurant).ToDto();
    }

    public async Task<RestaurantDto> CreateAsync(CreateRestaurantRequest request, CancellationToken cancellationToken = default)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? Slugify(request.Name)
            : Slugify(request.Slug);

        var slugExists = await _restaurantRepository.ExistsAsync(r => r.Slug == slug, cancellationToken);
        if (slugExists)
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

        await _restaurantRepository.AddAsync(restaurant, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return restaurant.ToDto();
    }

    public async Task<RestaurantDto> UpdateAsync(int id, UpdateRestaurantRequest request, CancellationToken cancellationToken = default)
    {
        var restaurant = await _restaurantRepository.GetWithFoodsAsync(id, cancellationToken);
        if (restaurant is null)
        {
            throw new KeyNotFoundException($"Restaurant with ID '{id}' was not found.");
        }

        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? Slugify(request.Name)
            : Slugify(request.Slug);

        if (slug != restaurant.Slug)
        {
            var slugExists = await _restaurantRepository.ExistsAsync(r => r.Slug == slug && r.Id != id, cancellationToken);
            if (slugExists)
            {
                throw new InvalidOperationException($"Restaurant with slug '{slug}' already exists.");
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

        await _restaurantRepository.UpdateAsync(restaurant, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return restaurant.ToDto();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var restaurant = await _restaurantRepository.GetByIdAsync(id, cancellationToken);
        if (restaurant is null)
        {
            throw new KeyNotFoundException($"Restaurant with ID '{id}' was not found.");
        }

        await _restaurantRepository.DeleteAsync(restaurant, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private static string Slugify(string text)
    {
        var slug = text.Trim().ToLowerInvariant();
        slug = Regex.Replace(slug, @"[^a-z0-9\s-]", "");
        slug = Regex.Replace(slug, @"\s+", "-").Trim('-');
        return string.IsNullOrEmpty(slug) ? "restaurant" : slug;
    }
}
