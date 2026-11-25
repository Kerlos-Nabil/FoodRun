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

    public async Task<IReadOnlyList<AddressDto>> GetByUserIdAsync(Guid? userId, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId.Value;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);
        var targetUserId = (isAdmin && userId.HasValue) ? userId.Value : currentUserId;

        var addresses = await _addressRepository.GetByUserIdAsync(targetUserId, cancellationToken);
        return addresses.Select(a => a.ToDto()).ToList();
    }

    public async Task<AddressDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var address = await _addressRepository.GetByIdAsync(id, cancellationToken);
        if (address is null)
        {
            throw new NotFoundException("Address", id);
        }

        AuthorizeAddressAccess(address);
        return address.ToDto();
    }

    public async Task<AddressDto> CreateAsync(CreateAddressRequest request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId.Value;
        var existing = await _addressRepository.GetByUserIdAsync(currentUserId, cancellationToken);

        var isDefault = request.IsDefault || existing.Count == 0;

        if (isDefault)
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
            Label = string.IsNullOrWhiteSpace(request.Label) ? "Home" : request.Label,
            RecipientName = request.RecipientName,
            Phone = request.Phone,
            Street = request.Street,
            Building = request.Building,
            Apartment = request.Apartment,
            City = request.City,
            Area = request.Area,
            DeliveryNotes = request.DeliveryNotes,
            IsDefault = isDefault
        };

        await _addressRepository.AddAsync(address, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return address.ToDto();
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var address = await _addressRepository.GetByIdAsync(id, cancellationToken);
        if (address is null)
        {
            throw new NotFoundException("Address", id);
        }

        AuthorizeAddressAccess(address);

        await _addressRepository.DeleteAsync(address, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }

    private void AuthorizeAddressAccess(Address address)
    {
        var currentUserId = _currentUserService.UserId!.Value;
        var isAdmin = _currentUserService.Roles.Contains(AppRoles.Admin);

        if (!isAdmin && address.UserId != currentUserId)
        {
            throw new ForbiddenException("You do not have permission to access this address.");
        }
    }
}
