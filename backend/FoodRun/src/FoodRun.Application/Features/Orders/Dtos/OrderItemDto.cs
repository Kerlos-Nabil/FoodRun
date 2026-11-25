namespace FoodRun.Application.Features.Orders.Dtos;

public record OrderItemDto(
    Guid Id,
    Guid FoodId,
    string FoodName,
    string? FoodImage,
    decimal UnitPrice,
    int Quantity,
    decimal TotalPrice
);
