using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Application.Features.Orders.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;
using FoodRun.Domain.Enums;

namespace FoodRun.Application.Features.Orders;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;
    private readonly IRestaurantRepository _restaurantRepository;
    private readonly IFoodRepository _foodRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeProvider _dateTimeProvider;

    public OrderService(
        IOrderRepository orderRepository,
        IRestaurantRepository restaurantRepository,
        IFoodRepository foodRepository,
        IUnitOfWork unitOfWork,
        ICurrentUserService currentUserService,
        IDateTimeProvider dateTimeProvider)
    {
        _orderRepository = orderRepository;
        _restaurantRepository = restaurantRepository;
        _foodRepository = foodRepository;
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
        _dateTimeProvider = dateTimeProvider;
    }

    public async Task<IReadOnlyList<OrderDto>> GetOrdersAsync(
        string? userId,
        OrderStatus? status,
        CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;
        var roles = _currentUserService.Roles;
        var isAdminOrCourier = roles.Contains(AppRoles.Admin) || roles.Contains(AppRoles.Courier);

        IReadOnlyList<Order> orders;

        if (!isAdminOrCourier)
        {
            // Customers can only view their own orders
            orders = await _orderRepository.GetByUserIdAsync(currentUserId, cancellationToken);
        }
        else
        {
            // Admins or Couriers can filter by userId if provided, or see all orders
            if (!string.IsNullOrWhiteSpace(userId))
            {
                orders = await _orderRepository.GetByUserIdAsync(userId, cancellationToken);
            }
            else
            {
                orders = await _orderRepository.GetAllWithItemsAsync(cancellationToken);
            }
        }

        if (status.HasValue)
        {
            orders = orders.Where(o => o.Status == status.Value).ToList();
        }

        return orders.Select(o => o.ToDto()).ToList();
    }

    public async Task<OrderDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        var order = await _orderRepository.GetWithItemsAsync(id, cancellationToken);
        if (order is null)
        {
            throw new KeyNotFoundException($"Order with ID '{id}' was not found.");
        }

        EnsureOrderAccess(order);
        return order.ToDto();
    }

    public async Task<OrderDto> GetByOrderNumberAsync(string orderNumber, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        var order = await _orderRepository.GetByOrderNumberAsync(orderNumber, cancellationToken);
        if (order is null)
        {
            throw new KeyNotFoundException($"Order with number '{orderNumber}' was not found.");
        }

        EnsureOrderAccess(order);
        return order.ToDto();
    }

    public async Task<OrderDto> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || string.IsNullOrWhiteSpace(_currentUserService.UserId))
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId;

        // 1. Validate Restaurant exists and is open
        var restaurant = await _restaurantRepository.GetByIdAsync(request.RestaurantId, cancellationToken);
        if (restaurant is null)
        {
            throw new KeyNotFoundException($"Restaurant with ID '{request.RestaurantId}' was not found.");
        }

        if (!restaurant.IsOpen)
        {
            throw new InvalidOperationException($"Restaurant '{restaurant.Name}' is currently closed.");
        }

        // 2. Fetch and validate food items
        if (request.Items == null || !request.Items.Any())
        {
            throw new InvalidOperationException("An order must contain at least one item.");
        }

        var orderItems = new List<OrderItem>();
        decimal subtotal = 0m;

        foreach (var itemReq in request.Items)
        {
            var food = await _foodRepository.GetByIdAsync(itemReq.FoodId, cancellationToken);
            if (food is null)
            {
                throw new KeyNotFoundException($"Food item with ID '{itemReq.FoodId}' was not found.");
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

        // 3. Minimum order check
        if (restaurant.MinimumOrder > 0 && subtotal < restaurant.MinimumOrder)
        {
            throw new InvalidOperationException($"Order subtotal (${subtotal:F2}) does not meet the minimum order requirement (${restaurant.MinimumOrder:F2}) for this restaurant.");
        }

        // 4. Calculate Financials
        decimal deliveryFee = restaurant.DeliveryFee;
        decimal discount = 0m; // Default no discount
        decimal taxRate = 0.08m; // 8% tax
        decimal tax = Math.Round(subtotal * taxRate, 2);
        decimal total = subtotal + deliveryFee - discount + tax;

        // 5. Generate unique human-readable order number
        var orderNumber = $"FR-{_dateTimeProvider.UtcNow:yyyyMMdd}-{new Random().Next(1000, 9999)}";

        // 6. Assemble Order Entity with Value Objects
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
            ShippingDeliveryNotes = request.ShippingAddress.DeliveryNotes,
            Items = orderItems
        };

        var created = await _orderRepository.AddAsync(order, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return created.ToDto();
    }

    public async Task<OrderDto> UpdateStatusAsync(int id, UpdateOrderStatusRequest request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated)
        {
            throw new UnauthorizedAccessException("User is not authenticated.");
        }

        var roles = _currentUserService.Roles;
        var isAdminOrCourier = roles.Contains(AppRoles.Admin) || roles.Contains(AppRoles.Courier);

        if (!isAdminOrCourier)
        {
            throw new UnauthorizedAccessException("Only administrators and couriers can update order status.");
        }

        var order = await _orderRepository.GetWithItemsAsync(id, cancellationToken);
        if (order is null)
        {
            throw new KeyNotFoundException($"Order with ID '{id}' was not found.");
        }

        order.Status = request.Status;

        if (request.Status == OrderStatus.Delivered)
        {
            order.DeliveredAtUtc = _dateTimeProvider.UtcNow;
        }

        if (request.Courier is not null)
        {
            order.CourierId = request.Courier.CourierId;
            order.CourierName = request.Courier.Name;
            order.CourierPhone = request.Courier.Phone;
            order.CourierVehicleType = request.Courier.VehicleType;
        }

        await _orderRepository.UpdateAsync(order, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    private void EnsureOrderAccess(Order order)
    {
        var roles = _currentUserService.Roles;
        var isAdminOrCourier = roles.Contains(AppRoles.Admin) || roles.Contains(AppRoles.Courier);
        var currentUserId = _currentUserService.UserId;

        if (!isAdminOrCourier && !string.Equals(order.UserId, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new UnauthorizedAccessException("You do not have permission to access this order.");
        }
    }
}
