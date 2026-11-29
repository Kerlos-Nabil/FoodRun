using FoodRun.Application.Features.Addresses.Dtos;

namespace FoodRun.Application.Features.Addresses;

public interface IAddressService
{
    Task<IReadOnlyList<AddressDto>> GetByUserIdAsync(string? userId, CancellationToken cancellationToken = default);
    Task<AddressDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<AddressDto> CreateAsync(CreateAddressRequest request, CancellationToken cancellationToken = default);
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
