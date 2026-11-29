using FoodRun.Domain.Common;

namespace FoodRun.Domain.ValueObjects;

public class CourierInfo : ValueObject
{
    public string? CourierId { get; }
    public string Name { get; }
    public string Phone { get; }
    public string? VehicleType { get; }

    // Required by EF Core
    protected CourierInfo()
    {
        Name = string.Empty;
        Phone = string.Empty;
    }

    public CourierInfo(string? courierId, string name, string phone, string? vehicleType = null)
    {
        CourierId = courierId;
        Name = name;
        Phone = phone;
        VehicleType = vehicleType;
    }

    protected override IEnumerable<object?> GetEqualityComponents()
    {
        yield return CourierId;
        yield return Name;
        yield return Phone;
        yield return VehicleType;
    }
}
