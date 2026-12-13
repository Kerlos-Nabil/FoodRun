using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Features.Orders.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;
using FoodRun.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Features.Orders;

public class OrderService : IOrderService
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeProvider _dateTimeProvider;

    public OrderService(
        IApplicationDbContext dbContext,
        ICurrentUserService currentUserService,
        IDateTimeProvider dateTimeProvider)
    {
        _dbContext = dbContext;
        _currentUserService = currentUserService;
        _dateTimeProvider = dateTimeProvider;
    }

    public async Task<IReadOnlyList<OrderDto>> GetOrdersAsync(
        string? userId,
        OrderStatus? status,
        CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();
        var roles = _currentUserService.Roles;
        var isAdminOrCourier = roles.Contains(AppRoles.Admin) || roles.Contains(AppRoles.Courier);

        var query = _dbContext.Orders
            .AsNoTracking()
            .Include(o => o.Items)
            .AsQueryable();

        if (!isAdminOrCourier)
        {
            query = query.Where(o => o.UserId == currentUserId);
        }
        else if (!string.IsNullOrWhiteSpace(userId))
        {
            query = query.Where(o => o.UserId == userId);
        }

        if (status.HasValue)
        {
            query = query.Where(o => o.Status == status.Value);
        }

        var orders = await query
            .OrderByDescending(o => o.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return orders.Select(o => o.ToDto()).ToList();
    }

    public async Task<OrderDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();

        var order = await _dbContext.Orders
            .AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Order with ID '{id}' was not found.");

        EnsureOrderAccess(order, currentUserId);
        return order.ToDto();
    }

    public async Task<OrderDto> GetByOrderNumberAsync(string orderNumber, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();

        var order = await _dbContext.Orders
            .AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.OrderNumber == orderNumber, cancellationToken)
            ?? throw new NotFoundException($"Order with number '{orderNumber}' was not found.");

        EnsureOrderAccess(order, currentUserId);
        return order.ToDto();
    }

    public async Task<OrderDto> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken = default)
    {
        var currentUserId = _currentUserService.RequireUserId();

        var restaurant = await _dbContext.Restaurants
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == request.RestaurantId, cancellationToken)
            ?? throw new NotFoundException($"Restaurant with ID '{request.RestaurantId}' was not found.");

        if (!restaurant.IsOpen)
        {
            throw new InvalidOperationException($"Restaurant '{restaurant.Name}' is currently closed.");
        }

        if (request.Items == null || request.Items.Count == 0)
        {
            throw new InvalidOperationException("An order must contain at least one item.");
        }

        var foodIds = request.Items.Select(i => i.FoodId).Distinct().ToList();
        var foodsById = await _dbContext.Foods
            .AsNoTracking()
            .Where(f => foodIds.Contains(f.Id))
            .ToDictionaryAsync(f => f.Id, cancellationToken);

        var orderItems = new List<OrderItem>();
        decimal subtotal = 0m;

        foreach (var itemReq in request.Items)
        {
            if (!foodsById.TryGetValue(itemReq.FoodId, out var food))
            {
                throw new NotFoundException($"Food item with ID '{itemReq.FoodId}' was not found.");
            }

            if (food.RestaurantId != restaurant.Id)
            {
                throw new InvalidOperationException($"Item '{food.Name}' does not belong to '{restaurant.Name}'.");
            }

            if (!food.IsAvailable)
            {
                throw new InvalidOperationException($"Item '{food.Name}' is currently unavailable.");
            }

            if (itemReq.Quantity <= 0)
            {
                throw new InvalidOperationException($"Quantity for item '{food.Name}' must be greater than 0.");
            }

            var itemTotal = food.Price * itemReq.Quantity;
            subtotal += itemTotal;

            orderItems.Add(new OrderItem
            {
                FoodId = food.Id,
                FoodName = food.Name,
                FoodImage = food.ImageUrl,
                UnitPrice = food.Price,
                Quantity = itemReq.Quantity,
                TotalPrice = itemTotal
            });
        }

        if (restaurant.MinimumOrder > 0 && subtotal < restaurant.MinimumOrder)
        {
            throw new InvalidOperationException($"Order subtotal (${subtotal:F2}) does not meet the minimum order requirement (${restaurant.MinimumOrder:F2}) for this restaurant.");
        }

        decimal deliveryFee = restaurant.DeliveryFee;
        decimal discount = 0m;
        decimal taxRate = 0.08m;
        decimal tax = Math.Round(subtotal * taxRate, 2);
        decimal total = subtotal + deliveryFee - discount + tax;

        var orderNumber = $"FR-{_dateTimeProvider.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";

        var order = new Order
        {
            OrderNumber = orderNumber,
            UserId = currentUserId,
            RestaurantId = restaurant.Id,
            RestaurantName = restaurant.Name,
            Subtotal = subtotal,
            DeliveryFee = deliveryFee,
            Discount = discount,
            Tax = tax,
            Total = total,
            Status = OrderStatus.Pending,
            PaymentMethod = request.PaymentMethod,
            ShippingStreet = request.ShippingAddress.Street ?? string.Empty,
            ShippingBuilding = request.ShippingAddress.Building ?? string.Empty,
            ShippingApartment = request.ShippingAddress.Apartment,
            ShippingCity = request.ShippingAddress.City ?? string.Empty,
            ShippingArea = request.ShippingAddress.Area ?? string.Empty,
            ShippingPhone = request.ShippingAddress.Phone ?? string.Empty,
            ShippingDeliveryNotes = request.ShippingAddress.DeliveryNotes ?? request.DeliveryNotes,
            Items = orderItems
        };

        _dbContext.Orders.Add(order);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    public async Task<OrderDto> UpdateStatusAsync(int id, UpdateOrderStatusRequest request, CancellationToken cancellationToken = default)
    {
        var order = await _dbContext.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id, cancellationToken)
            ?? throw new NotFoundException($"Order with ID '{id}' was not found.");

        order.Status = request.Status;
        order.DeliveredAtUtc = request.Status == OrderStatus.Delivered ? _dateTimeProvider.UtcNow : null;

        if (request.Courier is not null)
        {
            order.CourierId = request.Courier.CourierId;
            order.CourierName = request.Courier.Name;
            order.CourierPhone = request.Courier.Phone;
            order.CourierVehicleType = request.Courier.VehicleType;
        }

        await _dbContext.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    private void EnsureOrderAccess(Order order, string currentUserId)
    {
        var roles = _currentUserService.Roles;
        var isAdminOrCourier = roles.Contains(AppRoles.Admin) || roles.Contains(AppRoles.Courier);

        if (!isAdminOrCourier && !string.Equals(order.UserId, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException("You do not have permission to access this order.");
        }
    }
}
