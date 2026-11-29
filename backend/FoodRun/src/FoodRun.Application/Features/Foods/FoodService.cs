using System.Text.RegularExpressions;
using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Foods.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Features.Foods;

public class FoodService : IFoodService
{
    private readonly IFoodRepository _foodRepository;
    private readonly IRestaurantRepository _restaurantRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IUnitOfWork _unitOfWork;

    public FoodService(
        IFoodRepository foodRepository,
        IRestaurantRepository restaurantRepository,
        ICategoryRepository categoryRepository,
        IUnitOfWork unitOfWork)
    {
        _foodRepository = foodRepository;
        _restaurantRepository = restaurantRepository;
        _categoryRepository = categoryRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<PagedResult<FoodDto>> GetAllAsync(
        FoodFilterParams filterParams,
        CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.ListAllAsync(cancellationToken);
        var query = foods.AsQueryable();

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
            query = query.Where(f => f.Name.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                                     (!string.IsNullOrEmpty(f.Description) && f.Description.Contains(search, StringComparison.OrdinalIgnoreCase)));
        }

        if (filterParams.PopularOnly.HasValue && filterParams.PopularOnly.Value)
        {
            query = query.Where(f => f.IsPopular);
        }

        if (filterParams.AvailableOnly.HasValue && filterParams.AvailableOnly.Value)
        {
            query = query.Where(f => f.IsAvailable);
        }

        if (!string.IsNullOrWhiteSpace(filterParams.Dietary))
        {
            query = query.Where(f => !string.IsNullOrEmpty(f.Dietary) &&
                                     f.Dietary.Contains(filterParams.Dietary, StringComparison.OrdinalIgnoreCase));
        }

        if (filterParams.MinPrice.HasValue)
        {
            query = query.Where(f => f.Price >= filterParams.MinPrice.Value);
        }

        if (filterParams.MaxPrice.HasValue)
        {
            query = query.Where(f => f.Price <= filterParams.MaxPrice.Value);
        }

        var totalCount = query.Count();
        var items = query
            .OrderByDescending(f => f.Rating)
            .ThenBy(f => f.Name)
            .Skip((filterParams.PageNumber - 1) * filterParams.PageSize)
            .Take(filterParams.PageSize)
            .Select(f => f.ToDto())
            .ToList();

        return new PagedResult<FoodDto>(items, totalCount, filterParams.PageNumber, filterParams.PageSize);
    }

    public async Task<FoodDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetWithDetailsAsync(id, cancellationToken);
        if (food is null)
        {
            throw new KeyNotFoundException($"Food with ID '{id}' was not found.");
        }

        return food.ToDto();
    }

    public async Task<FoodDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.ListAsync(f => f.Slug == slug, cancellationToken);
        var food = foods.FirstOrDefault();
        if (food is null)
        {
            throw new KeyNotFoundException($"Food with slug '{slug}' was not found.");
        }

        var withDetails = await _foodRepository.GetWithDetailsAsync(food.Id, cancellationToken);
        return (withDetails ?? food).ToDto();
    }

    public async Task<FoodDto> CreateAsync(CreateFoodRequest request, CancellationToken cancellationToken = default)
    {
        var restaurantExists = await _restaurantRepository.ExistsAsync(r => r.Id == request.RestaurantId, cancellationToken);
        if (!restaurantExists)
        {
            throw new KeyNotFoundException($"Restaurant with ID '{request.RestaurantId}' was not found.");
        }

        var categoryExists = await _categoryRepository.ExistsAsync(c => c.Id == request.CategoryId, cancellationToken);
        if (!categoryExists)
        {
            throw new KeyNotFoundException($"Category with ID '{request.CategoryId}' was not found.");
        }

        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? Slugify(request.Name)
            : Slugify(request.Slug);

        var slugExists = await _foodRepository.ExistsAsync(
            f => f.RestaurantId == request.RestaurantId && f.Slug == slug, cancellationToken);
        if (slugExists)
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

        await _foodRepository.AddAsync(food, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return food.ToDto();
    }

    public async Task<FoodDto> UpdateAsync(int id, UpdateFoodRequest request, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(id, cancellationToken);
        if (food is null)
        {
            throw new KeyNotFoundException($"Food with ID '{id}' was not found.");
        }

        var restaurantExists = await _restaurantRepository.ExistsAsync(r => r.Id == request.RestaurantId, cancellationToken);
        if (!restaurantExists)
        {
            throw new KeyNotFoundException($"Restaurant with ID '{request.RestaurantId}' was not found.");
        }

        var categoryExists = await _categoryRepository.ExistsAsync(c => c.Id == request.CategoryId, cancellationToken);
        if (!categoryExists)
        {
            throw new KeyNotFoundException($"Category with ID '{request.CategoryId}' was not found.");
        }

        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? Slugify(request.Name)
            : Slugify(request.Slug);

        if (slug != food.Slug || request.RestaurantId != food.RestaurantId)
        {
            var slugExists = await _foodRepository.ExistsAsync(
                f => f.RestaurantId == request.RestaurantId && f.Slug == slug && f.Id != id, cancellationToken);
            if (slugExists)
            {
                throw new InvalidOperationException($"Food with slug '{slug}' already exists for this restaurant.");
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

        await _foodRepository.UpdateAsync(food, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return food.ToDto();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(id, cancellationToken);
        if (food is null)
        {
            throw new KeyNotFoundException($"Food with ID '{id}' was not found.");
        }

        await _foodRepository.DeleteAsync(food, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private static string Slugify(string text)
    {
        var slug = text.Trim().ToLowerInvariant();
        slug = Regex.Replace(slug, @"[^a-z0-9\s-]", "");
        slug = Regex.Replace(slug, @"\s+", "-").Trim('-');
        return string.IsNullOrEmpty(slug) ? "food-item" : slug;
    }
}
