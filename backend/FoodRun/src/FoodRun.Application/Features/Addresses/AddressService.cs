using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Addresses.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Features.Addresses;

public class AddressService : IAddressService
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;

    public AddressService(IApplicationDbContext dbContext, ICurrentUserService currentUserService)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
    }

    public async Task<IReadOnlyList<AddressDto>> GetByUserIdAsync(string? userId, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);
        var targetUserId = (isAdmin && !string.IsNullOrWhiteSpace(userId)) ? userId : currentUserId;

        var addresses = await _dbContext.Addresses
            .AsNoTracking()
            .Where(a => a.UserId == targetUserId)
            .OrderByDescending(a => a.IsDefault)
            .ThenByDescending(a => a.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return addresses.Select(a => a.ToDto()).ToList();
    }

    public async Task<AddressDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var address = await _dbContext.Addresses
            .AsNoTracking()
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Address with ID '{id}' was not found.");

        EnsureAddressAccess(address, currentUserId, "view");
        return address.ToDto();
    }

    public async Task<AddressDto> CreateAsync(CreateAddressRequest request, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var existing = await _dbContext.Addresses
            .Where(a => a.UserId == currentUserId)
            .ToListAsync(cancellationToken);

        if (request.IsDefault)
        {
            foreach (var item in existing.Where(a => a.IsDefault))
            {
                item.IsDefault = false;
            }
        }

        var address = new Address
        {
            UserId = currentUserId,
            Label = request.Label,
            RecipientName = request.RecipientName,
            Phone = request.Phone,
            Street = request.Street,
            Building = request.Building,
            Apartment = request.Apartment,
            City = request.City,
            Area = request.Area,
            DeliveryNotes = request.DeliveryNotes,
            IsDefault = existing.Count == 0 || request.IsDefault
        };

        _dbContext.Addresses.Add(address);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return address.ToDto();
    }

    public async Task DeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var address = await _dbContext.Addresses.FirstOrDefaultAsync(a => a.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Address with ID '{id}' was not found.");

        EnsureAddressAccess(address, currentUserId, "delete");

        _dbContext.Addresses.Remove(address);
        await _dbContext.SaveChangesAsync(cancellationToken);
    }

    private void EnsureAddressAccess(Address address, string currentUserId, string action)
    {
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);
        if (!isAdmin && !string.Equals(address.UserId, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException($"You do not have permission to {action} this address.");
        }
    }
}
