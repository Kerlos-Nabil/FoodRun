using FoodRun.Application.Features.Addresses.Dtos;
using FoodRun.Domain.Entities;

namespace FoodRun.Application.Mapping;

public static class AddressMappingExtensions
{
    public static AddressDto ToDto(this Address address)
    {
        return new AddressDto(
            address.Id,
            address.UserId,
            address.Label,
            address.RecipientName,
            address.Phone,
            address.Street,
            address.Building,
            address.Apartment,
            address.City,
            address.Area,
            address.DeliveryNotes,
            address.IsDefault,
            address.CreatedAtUtc
        );
    }
}
