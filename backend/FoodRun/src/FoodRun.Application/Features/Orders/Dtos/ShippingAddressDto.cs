namespace FoodRun.Application.Features.Orders.Dtos;

public record ShippingAddressDto(
    string Street,
    string? Building = null,
    string? Apartment = null,
    string City = "",
    string? Area = null,
    string Phone = "",
    string? DeliveryNotes = null,
    string? RecipientName = null
);
