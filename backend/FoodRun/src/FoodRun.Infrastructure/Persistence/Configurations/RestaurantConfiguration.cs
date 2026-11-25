using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FoodRun.Infrastructure.Persistence.Configurations;

public class RestaurantConfiguration : IEntityTypeConfiguration<Restaurant>
{
    public void Configure(EntityTypeBuilder<Restaurant> builder)
    {
        builder.ToTable("Restaurants");

        builder.HasKey(r => r.Id);

        builder.Property(r => r.Name)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(r => r.Slug)
            .IsRequired()
            .HasMaxLength(180);

        builder.HasIndex(r => r.Slug)
            .IsUnique();

        builder.Property(r => r.Description)
            .HasMaxLength(1000);

        builder.Property(r => r.ImageUrl)
            .HasMaxLength(500);

        builder.Property(r => r.Cuisine)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(r => r.Rating)
            .HasPrecision(3, 2);

        builder.Property(r => r.DeliveryFee)
            .HasPrecision(18, 2);

        builder.Property(r => r.MinimumOrder)
            .HasPrecision(18, 2);

        builder.Property(r => r.DeliveryTime)
            .HasMaxLength(50);

        builder.Property(r => r.Badge)
            .HasMaxLength(50);

        builder.Property(r => r.Address)
            .IsRequired()
            .HasMaxLength(300);

        builder.Property(r => r.Phone)
            .IsRequired()
            .HasMaxLength(50);

        builder.HasMany(r => r.Foods)
            .WithOne(f => f.Restaurant)
            .HasForeignKey(f => f.RestaurantId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
