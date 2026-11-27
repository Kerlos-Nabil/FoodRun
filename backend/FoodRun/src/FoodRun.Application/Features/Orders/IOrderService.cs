using FoodRun.Application.Features.Orders.Dtos;
using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders;

public interface IOrderService
{
    Task<IReadOnlyList<OrderDto>> GetOrdersAsync(string? userId, OrderStatus? status, CancellationToken cancellationToken = default);
    Task<OrderDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<OrderDto> GetByOrderNumberAsync(string orderNumber, CancellationToken cancellationToken = default);
    Task<OrderDto> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken = default);
    Task<OrderDto> UpdateStatusAsync(int id, UpdateOrderStatusRequest request, CancellationToken cancellationToken = default);
}
