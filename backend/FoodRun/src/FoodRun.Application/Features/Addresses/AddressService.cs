using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Application.Features.Addresses.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Features.Addresses;

public class AddressService : IAddressService
{
    private readonly IAddressRepository _addressRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;

    public AddressService(
        IAddressRepository addressRepository,
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUserService)
    {
        _addressRepository = addressRepository;
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<IReadOnlyList<AddressDto>> GetByUserIdAsync(string? userId, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);
        var targetUserId = (isAdmin && !string.IsNullOrWhiteSpace(userId)) ? userId : currentUserId;

        var addresses = await _addressRepository.GetByUserIdAsync(targetUserId, cancellationToken);
        return addresses.Select(a => a.ToDto()).ToList();
    }

    public async Task<AddressDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var address = await _addressRepository.GetByIdAsync(id, cancellationToken);
        if (address is null)
        {
            throw new NotFoundException($"Address with ID '{id}' was not found.");
        }

        var currentUserId = _currentUserService.UserId;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);

        if (!isAdmin && !string.Equals(address.UserId, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException("You do not have permission to view this address.");
        }

        return address.ToDto();
    }

    public async Task<AddressDto> CreateAsync(CreateAddressRequest request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;
        var existing = await _addressRepository.GetByUserIdAsync(currentUserId, cancellationToken);

        // If this is set as default, reset previous default
        if (request.IsDefault && existing.Any())
        {
            var currentDefault = await _addressRepository.GetDefaultByUserIdAsync(currentUserId, cancellationToken);
            if (currentDefault is not null)
            {
                currentDefault.IsDefault = false;
                await _addressRepository.UpdateAsync(currentDefault, cancellationToken);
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
            IsDefault = !existing.Any() || request.IsDefault // First address is automatically default
        };

        var created = await _addressRepository.AddAsync(address, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return created.ToDto();
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var address = await _addressRepository.GetByIdAsync(id, cancellationToken);
        if (address is null)
        {
            throw new NotFoundException($"Address with ID '{id}' was not found.");
        }

        var currentUserId = _currentUserService.UserId;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);

        if (!isAdmin && !string.Equals(address.UserId, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException("You do not have permission to delete this address.");
        }

        await _addressRepository.DeleteAsync(address, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
