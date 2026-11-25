namespace FoodRun.Application.Features.Orders.Dtos;

public record CourierInfoDto(
    Guid? CourierId,
    string Name,
    string Phone,
    string? VehicleType = null
);
