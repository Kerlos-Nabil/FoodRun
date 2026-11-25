using FoodRun.Domain.Common;

namespace FoodRun.Domain.ValueObjects;

public class ShippingAddress : ValueObject
{
    public string Street { get; }
    public string Building { get; }
    public string? Apartment { get; }
    public string City { get; }
    public string Area { get; }
    public string Phone { get; }
    public string? DeliveryNotes { get; }

    // Required by EF Core
    protected ShippingAddress()
    {
        Street = string.Empty;
        Building = string.Empty;
        City = string.Empty;
        Area = string.Empty;
        Phone = string.Empty;
    }

    public ShippingAddress(
        string street,
        string building,
        string? apartment,
        string city,
        string area,
        string phone,
        string? deliveryNotes = null)
    {
        Street = street;
        Building = building;
        Apartment = apartment;
        City = city;
        Area = area;
        Phone = phone;
        DeliveryNotes = deliveryNotes;
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return Street;
        yield return Building;
        yield return Apartment;
        yield return City;
        yield return Area;
        yield return Phone;
        yield return DeliveryNotes;
    }
}
