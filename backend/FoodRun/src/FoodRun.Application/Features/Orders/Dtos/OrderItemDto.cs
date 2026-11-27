namespace FoodRun.Application.Features.Orders.Dtos;

public record OrderItemDto(
    int Id,
    int FoodId,
    string FoodName,
    string? FoodImage,
    decimal UnitPrice,
    int Quantity,
    decimal TotalPrice
);
