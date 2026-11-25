using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FoodRun.Infrastructure.Persistence.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("Orders");

        builder.HasKey(o => o.Id);

        builder.Property(o => o.OrderNumber)
            .IsRequired()
            .HasMaxLength(50);

        builder.HasIndex(o => o.OrderNumber)
            .IsUnique();

        builder.Property(o => o.RestaurantName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(o => o.Subtotal)
            .HasPrecision(18, 2);

        builder.Property(o => o.DeliveryFee)
            .HasPrecision(18, 2);

        builder.Property(o => o.Discount)
            .HasPrecision(18, 2);

        builder.Property(o => o.Tax)
            .HasPrecision(18, 2);

        builder.Property(o => o.Total)
            .HasPrecision(18, 2);

        // Value Object: ShippingAddress (Owned Entity)
        builder.OwnsOne(o => o.ShippingAddress, sa =>
        {
            sa.Property(p => p.Street).HasColumnName("ShippingStreet").HasMaxLength(200).IsRequired();
            sa.Property(p => p.Building).HasColumnName("ShippingBuilding").HasMaxLength(100).IsRequired();
            sa.Property(p => p.Apartment).HasColumnName("ShippingApartment").HasMaxLength(50);
            sa.Property(p => p.City).HasColumnName("ShippingCity").HasMaxLength(100).IsRequired();
            sa.Property(p => p.Area).HasColumnName("ShippingArea").HasMaxLength(100).IsRequired();
            sa.Property(p => p.Phone).HasColumnName("ShippingPhone").HasMaxLength(50).IsRequired();
            sa.Property(p => p.DeliveryNotes).HasColumnName("ShippingDeliveryNotes").HasMaxLength(500);
        });

        // Value Object: CourierInfo (Owned Entity)
        builder.OwnsOne(o => o.Courier, c =>
        {
            c.Property(p => p.CourierId).HasColumnName("CourierId");
            c.Property(p => p.Name).HasColumnName("CourierName").HasMaxLength(100);
            c.Property(p => p.Phone).HasColumnName("CourierPhone").HasMaxLength(50);
            c.Property(p => p.VehicleType).HasColumnName("CourierVehicleType").HasMaxLength(50);
        });

        builder.HasMany(o => o.Items)
            .WithOne(i => i.Order)
            .HasForeignKey(i => i.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
