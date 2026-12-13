using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<Category> Categories { get; }
    DbSet<Restaurant> Restaurants { get; }
    DbSet<Food> Foods { get; }
    DbSet<Order> Orders { get; }
    DbSet<OrderItem> OrderItems { get; }
    DbSet<Address> Addresses { get; }
    DbSet<Notification> Notifications { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
