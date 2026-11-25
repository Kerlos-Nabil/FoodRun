using FoodRun.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace FoodRun.Infrastructure.Persistence.Configurations;

public class FoodConfiguration : IEntityTypeConfiguration<Food>
{
    public void Configure(EntityTypeBuilder<Food> builder)
    {
        builder.ToTable("Foods");

        builder.HasKey(f => f.Id);

        builder.Property(f => f.Name)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(f => f.Slug)
            .IsRequired()
            .HasMaxLength(180);

        builder.Property(f => f.Description)
            .HasMaxLength(1000);

        builder.Property(f => f.Price)
            .HasPrecision(18, 2);

        builder.Property(f => f.ImageUrl)
            .HasMaxLength(500);

        builder.Property(f => f.Rating)
            .HasPrecision(3, 2);

        builder.Property(f => f.PreparationTime)
            .HasMaxLength(50);

        builder.Property(f => f.Dietary)
            .HasMaxLength(100);

        builder.Property(f => f.Ingredients)
            .HasMaxLength(1000);

        builder.HasIndex(f => new { f.RestaurantId, f.Slug })
            .IsUnique();
    }
}
