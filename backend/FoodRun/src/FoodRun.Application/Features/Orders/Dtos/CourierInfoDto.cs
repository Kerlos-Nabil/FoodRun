namespace FoodRun.Application.Features.Orders.Dtos;

public record CourierInfoDto(
    string? CourierId,
    string Name,
    string Phone,
    string? VehicleType = null
);
