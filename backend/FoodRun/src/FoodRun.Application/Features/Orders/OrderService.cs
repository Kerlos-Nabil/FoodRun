using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Application.Common.Interfaces;
using FoodRun.Application.Common.Interfaces.Repositories;
using FoodRun.Application.Features.Orders.Dtos;
using FoodRun.Application.Mapping;
using FoodRun.Domain.Entities;
using FoodRun.Domain.Enums;
using FoodRun.Domain.ValueObjects;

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
        Guid? userId,
        OrderStatus? status,
        CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId.Value;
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
            if (userId.HasValue)
            {
                orders = await _orderRepository.GetByUserIdAsync(userId.Value, cancellationToken);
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

    public async Task<OrderDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var order = await _orderRepository.GetWithItemsAsync(id, cancellationToken);
        if (order is null)
        {
            throw new NotFoundException("Order", id);
        }

        AuthorizeOrderAccess(order);

        return order.ToDto();
    }

    public async Task<OrderDto> GetByOrderNumberAsync(string orderNumber, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var order = await _orderRepository.GetByOrderNumberAsync(orderNumber, cancellationToken);
        if (order is null)
        {
            throw new NotFoundException($"Order with order number '{orderNumber}' was not found.");
        }

        AuthorizeOrderAccess(order);

        return order.ToDto();
    }

    public async Task<OrderDto> CreateAsync(CreateOrderRequest request, CancellationToken cancellationToken = default)
    {
        if (!_currentUserService.IsAuthenticated || !_currentUserService.UserId.HasValue)
        {
            throw new UnauthorizedException("User is not authenticated.");
        }

        var currentUserId = _currentUserService.UserId.Value;

        var restaurant = await _restaurantRepository.GetByIdAsync(request.RestaurantId, cancellationToken);
        if (restaurant is null)
        {
            throw new NotFoundException("Restaurant", request.RestaurantId);
        }

        if (!restaurant.IsOpen)
        {
            throw new ValidationException($"Restaurant '{restaurant.Name}' is currently closed for new orders.");
        }

        var orderItems = new List<OrderItem>();
        decimal subtotal = 0m;

        foreach (var itemReq in request.Items)
        {
            var food = await _foodRepository.GetByIdAsync(itemReq.FoodId, cancellationToken);
            if (food is null)
            {
                throw new NotFoundException("Food", itemReq.FoodId);
            }

            if (food.RestaurantId != restaurant.Id)
            {
                throw new ValidationException($"Food item '{food.Name}' does not belong to restaurant '{restaurant.Name}'.");
            }

            if (!food.IsAvailable)
            {
                throw new ValidationException($"Food item '{food.Name}' is currently unavailable.");
            }

            var itemTotalPrice = food.Price * itemReq.Quantity;
            subtotal += itemTotalPrice;

            orderItems.Add(new OrderItem
            {
                FoodId = food.Id,
                FoodName = food.Name,
                FoodImage = food.ImageUrl,
                UnitPrice = food.Price,
                Quantity = itemReq.Quantity,
                TotalPrice = itemTotalPrice
            });
        }

        if (restaurant.MinimumOrder > 0 && subtotal < restaurant.MinimumOrder)
        {
            throw new ValidationException($"Order subtotal must be at least {restaurant.MinimumOrder:C} for {restaurant.Name}.");
        }

        var deliveryFee = restaurant.DeliveryFee;
        var tax = Math.Round(subtotal * 0.10m, 2);
        var discount = 0m;
        var total = subtotal + deliveryFee + tax - discount;

        var orderNumber = $"FR-{Random.Shared.Next(10000, 99999)}";

        var shippingAddress = new ShippingAddress(
            request.ShippingAddress.Street,
            request.ShippingAddress.Building ?? string.Empty,
            request.ShippingAddress.Apartment,
            request.ShippingAddress.City,
            request.ShippingAddress.Area ?? string.Empty,
            request.ShippingAddress.Phone,
            request.ShippingAddress.DeliveryNotes ?? request.DeliveryNotes
        );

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
            ShippingAddress = shippingAddress,
            Items = orderItems
        };

        await _orderRepository.AddAsync(order, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    public async Task<OrderDto> UpdateStatusAsync(
        Guid id,
        UpdateOrderStatusRequest request,
        CancellationToken cancellationToken = default)
    {
        var order = await _orderRepository.GetWithItemsAsync(id, cancellationToken);
        if (order is null)
        {
            throw new NotFoundException("Order", id);
        }

        if (order.Status == OrderStatus.Delivered)
        {
            throw new ConflictException("Delivered orders cannot be modified.");
        }

        if (order.Status == OrderStatus.Cancelled)
        {
            throw new ConflictException("Cancelled orders cannot be modified.");
        }

        order.Status = request.Status;

        if (request.Status == OrderStatus.Delivered)
        {
            order.DeliveredAtUtc = _dateTimeProvider.UtcNow;
        }

        if (request.Courier != null)
        {
            order.Courier = new CourierInfo(
                request.Courier.CourierId,
                request.Courier.Name,
                request.Courier.Phone,
                request.Courier.VehicleType
            );
        }

        await _orderRepository.UpdateAsync(order, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return order.ToDto();
    }

    private void AuthorizeOrderAccess(Order order)
    {
        var currentUserId = _currentUserService.UserId!.Value;
        var roles = _currentUserService.Roles;
        var isAdminOrCourier = roles.Contains(AppRoles.Admin) || roles.Contains(AppRoles.Courier);

        if (!isAdminOrCourier && order.UserId != currentUserId)
        {
            throw new ForbiddenException("You do not have permission to access this order.");
        }
    }
}
