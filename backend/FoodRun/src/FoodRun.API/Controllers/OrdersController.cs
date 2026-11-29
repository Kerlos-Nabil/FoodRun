using FoodRun.API.Contracts.Responses;
using FoodRun.Application.Common.Constants;
using FoodRun.Application.Features.Orders;
using FoodRun.Application.Features.Orders.Dtos;
using FoodRun.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodRun.API.Controllers;

[Authorize]
public class OrdersController : BaseApiController
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<OrderDto>>>> Get(
        [FromQuery] string? userId,
        [FromQuery] OrderStatus? status,
        CancellationToken cancellationToken = default)
    {
        var result = await _orderService.GetOrdersAsync(userId, status, cancellationToken);
        return Success(result);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> GetById(int id, CancellationToken cancellationToken = default)
    {
        var result = await _orderService.GetByIdAsync(id, cancellationToken);
        return Success(result);
    }

    [HttpGet("number/{orderNumber}")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> GetByNumber(string orderNumber, CancellationToken cancellationToken = default)
    {
        var result = await _orderService.GetByOrderNumberAsync(orderNumber, cancellationToken);
        return Success(result);
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<OrderDto>>> Create(
        [FromBody] CreateOrderRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _orderService.CreateAsync(request, cancellationToken);
        return Created(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:int}/status")]
    [Authorize(Roles = $"{AppRoles.Admin},{AppRoles.Courier}")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> UpdateStatus(
        int id,
        [FromBody] UpdateOrderStatusRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _orderService.UpdateStatusAsync(id, request, cancellationToken);
        return Success(result);
    }
}
