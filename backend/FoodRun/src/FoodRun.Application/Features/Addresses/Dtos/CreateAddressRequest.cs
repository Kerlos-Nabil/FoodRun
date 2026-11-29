namespace FoodRun.Application.Features.Addresses.Dtos;

// this record represents the data required to create a new address in the system.
public record CreateAddressRequest(
    string Label,
    string RecipientName,
    string Phone,
    string Street,
    string Building,
    string? Apartment,
    string City,
    string Area,
    string? DeliveryNotes = null,
    bool IsDefault = false
);
