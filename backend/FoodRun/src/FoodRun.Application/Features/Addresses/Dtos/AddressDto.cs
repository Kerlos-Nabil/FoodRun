namespace FoodRun.Application.Features.Addresses.Dtos;

public record AddressDto(
    Guid Id,
    string UserId,
    string Label,
    string RecipientName,
    string Phone,
    string Street,
    string Building,
    string? Apartment,
    string City,
    string Area,
    string? DeliveryNotes,
    bool IsDefault,
    DateTime CreatedAt
);
