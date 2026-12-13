using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Helpers;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Categories.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Features.Categories;

public class CategoryService : ICategoryService
{
    private readonly IApplicationDbContext _dbContext;

    public CategoryService(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<CategoryDto>> GetAllAsync(bool activeOnly = false, CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Categories.AsNoTracking();
        if (activeOnly)
        {
            query = query.Where(c => c.IsActive);
        }

        var items = await query
            .OrderBy(c => c.DisplayOrder)
            .ThenBy(c => c.Name)
            .Select(c => new { Category = c, FoodCount = c.Foods.Count })
            .ToListAsync(cancellationToken);

        return items.Select(x => x.Category.ToDto(x.FoodCount)).ToList();
    }

    public async Task<CategoryDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var item = await _dbContext.Categories
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new { Category = c, FoodCount = c.Foods.Count })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException($"Category with ID '{id}' was not found.");

        return item.Category.ToDto(item.FoodCount);
    }

    public async Task<CategoryDto> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var normalized = slug.Trim().ToLower();
        var item = await _dbContext.Categories
            .AsNoTracking()
            .Where(c => c.Slug.ToLower() == normalized)
            .Select(c => new { Category = c, FoodCount = c.Foods.Count })
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new NotFoundException($"Category with slug '{slug}' was not found.");

        return item.Category.ToDto(item.FoodCount);
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryRequest request, CancellationToken cancellationToken = default)
    {
        var slug = SlugHelper.Slugify(string.IsNullOrWhiteSpace(request.Slug) ? request.Name : request.Slug, "category");

        if (await _dbContext.Categories.AnyAsync(c => c.Slug == slug, cancellationToken))
        {
            slug = $"{slug}-{Guid.NewGuid().ToString()[..6]}";
        }

        var category = new Category
        {
            Name = request.Name.Trim(),
            Slug = slug,
            Description = request.Description?.Trim(),
            ImageUrl = request.Image,
            Icon = request.Icon,
            DisplayOrder = request.DisplayOrder,
            IsActive = true
        };

        _dbContext.Categories.Add(category);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return category.ToDto();
    }

    public async Task<CategoryDto> UpdateAsync(int id, UpdateCategoryRequest request, CancellationToken cancellationToken = default)
    {
        var category = await _dbContext.Categories.FirstOrDefaultAsync(c => c.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Category with ID '{id}' was not found.");

        var slug = SlugHelper.Slugify(string.IsNullOrWhiteSpace(request.Slug) ? request.Name : request.Slug, "category");
        if (slug != category.Slug)
        {
            if (await _dbContext.Categories.AnyAsync(c => c.Slug == slug && c.Id != id, cancellationToken))
            {
                throw new ConflictException($"Category with slug '{slug}' already exists.");
            }
            category.Slug = slug;
        }

        category.Name = request.Name.Trim();
        category.Description = request.Description?.Trim();
        category.ImageUrl = request.Image;
        category.Icon = request.Icon;
        category.DisplayOrder = request.DisplayOrder;
        category.IsActive = request.IsActive;

        await _dbContext.SaveChangesAsync(cancellationToken);

        var foodCount = await _dbContext.Foods.CountAsync(f => f.CategoryId == id, cancellationToken);
        return category.ToDto(foodCount);
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var category = await _dbContext.Categories.FirstOrDefaultAsync(c => c.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Category with ID '{id}' was not found.");

        if (await _dbContext.Foods.AnyAsync(f => f.CategoryId == id, cancellationToken))
        {
            throw new ConflictException($"Cannot delete category '{category.Name}' because dishes are still assigned to it.");
        }

        _dbContext.Categories.Remove(category);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
