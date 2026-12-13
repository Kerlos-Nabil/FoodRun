using FoodRun.Application.Common.Constants;
using FoodRun.Domain.Entities;
using FoodRun.Domain.Enums;
using FoodRun.Infrastructure.Identity.Models;
using FoodRun.Infrastructure.Persistence.Context;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace FoodRun.Infrastructure.Persistence.DataSeed;

public class FoodRunDataSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly ILogger<FoodRunDataSeeder> _logger;

    // Static Deterministic User GUIDs (Preserved as GUID strings)
    public const string AdminUserId = "33333333-3333-3333-3333-333333333301";
    public const string CustomerUserId = "33333333-3333-3333-3333-333333333302";
    public const string CourierUserId = "33333333-3333-3333-3333-333333333303";

    public FoodRunDataSeeder(
        ApplicationDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        ILogger<FoodRunDataSeeder> logger)
    {
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
        _logger = logger;
    }

    public async Task SeedAllAsync()
    {
        try
        {
            if (!await _context.Database.CanConnectAsync())
            {
                _logger.LogWarning("Database cannot be reached. Skipping data seeding.");
                return;
            }

            _logger.LogInformation("Starting FoodRun database seeding...");

            await SeedRolesAndUsersAsync();
            await SeedCategoriesAsync();
            await SeedRestaurantsAsync();
            await SeedFoodsAsync();
            await SeedAddressesAsync();
            await SeedOrdersAsync();
            await SeedNotificationsAsync();

            _logger.LogInformation("FoodRun database seeding completed successfully.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred during database seeding: {Message}", ex.Message);
        }
    }

    private async Task SeedRolesAndUsersAsync()
    {
        // 1. Seed Roles
        foreach (var role in AppRoles.All)
        {
            if (!await _roleManager.RoleExistsAsync(role))
            {
                await _roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        // 2. Seed Admin User
        var admin = await _userManager.FindByEmailAsync("admin@foodrun.com");
        if (admin is null)
        {
            admin = new ApplicationUser
            {
                Id = AdminUserId,
                UserName = "admin@foodrun.com",
                Email = "admin@foodrun.com",
                FullName = "FoodRun Administrator",
                PhoneNumber = "+1 (212) 555-0100",
                EmailConfirmed = true,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };
            var result = await _userManager.CreateAsync(admin, "Admin@FoodRun123!");
            if (result.Succeeded)
            {
                await _userManager.AddToRoleAsync(admin, AppRoles.Admin);
            }
        }

        // 3. Seed Customer User
        var customer = await _userManager.FindByEmailAsync("customer@foodrun.com");
        if (customer is null)
        {
            customer = new ApplicationUser
            {
                Id = CustomerUserId,
                UserName = "customer@foodrun.com",
                Email = "customer@foodrun.com",
                FullName = "Elena Rostova",
                PhoneNumber = "+1 (212) 555-0199",
                EmailConfirmed = true,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };
            var result = await _userManager.CreateAsync(customer, "Customer@123");
            if (result.Succeeded)
            {
                await _userManager.AddToRoleAsync(customer, AppRoles.Customer);
            }
        }

        // 4. Seed Courier User
        var courier = await _userManager.FindByEmailAsync("courier@foodrun.com");
        if (courier is null)
        {
            courier = new ApplicationUser
            {
                Id = CourierUserId,
                UserName = "courier@foodrun.com",
                Email = "courier@foodrun.com",
                FullName = "David Kim",
                PhoneNumber = "+1 (212) 555-0182",
                EmailConfirmed = true,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };
            var result = await _userManager.CreateAsync(courier, "Courier@123");
            if (result.Succeeded)
            {
                await _userManager.AddToRoleAsync(courier, AppRoles.Courier);
            }
        }
    }

    private async Task SeedCategoriesAsync()
    {
        if (await _context.Categories.AnyAsync()) return;

        var categories = new List<Category>
        {
            new()
            {
                Name = "Burgers",
                Slug = "burgers",
                Description = "Gourmet smash burgers, wagyu patties, and artisan buns",
                ImageUrl = "assets/images/cat-burgers.jpg",
                Icon = "🍔",
                DisplayOrder = 1,
                IsActive = true
            },
            new()
            {
                Name = "Artisan Pizzas",
                Slug = "artisan-pizzas",
                Description = "Wood-fired sourdough pizzas with authentic Neapolitan toppings",
                ImageUrl = "assets/images/cat-pizza.jpg",
                Icon = "🍕",
                DisplayOrder = 2,
                IsActive = true
            },
            new()
            {
                Name = "Asian & Noodles",
                Slug = "asian-noodles",
                Description = "Ramen bowls, bao buns, hand-rolled sushi, and stir-fries",
                ImageUrl = "assets/images/cat-asian.jpg",
                Icon = "🍜",
                DisplayOrder = 3,
                IsActive = true
            },
            new()
            {
                Name = "Desserts & Bakeries",
                Slug = "desserts-bakeries",
                Description = "Decadent cakes, French pastries, artisanal gelato, and cookies",
                ImageUrl = "assets/images/cat-desserts.jpg",
                Icon = "🍰",
                DisplayOrder = 4,
                IsActive = true
            },
            new()
            {
                Name = "Healthy & Bowls",
                Slug = "healthy-bowls",
                Description = "Nutrient-packed grain bowls, superfood salads, and fresh smoothies",
                ImageUrl = "assets/images/cat-healthy.jpg",
                Icon = "🥗",
                DisplayOrder = 5,
                IsActive = true
            },
            new()
            {
                Name = "Beverages & Coffee",
                Slug = "beverages-coffee",
                Description = "Specialty cold brews, craft sodas, organic juices, and bubble teas",
                ImageUrl = "assets/images/cat-drinks.jpg",
                Icon = "🥤",
                DisplayOrder = 6,
                IsActive = true
            }
        };

        await _context.Categories.AddRangeAsync(categories);
        await _context.SaveChangesAsync();
    }

    private async Task SeedRestaurantsAsync()
    {
        if (await _context.Restaurants.AnyAsync()) return;

        var restaurants = new List<Restaurant>
        {
            new()
            {
                Name = "The Truffle Room",
                Slug = "the-truffle-room",
                Description = "Artisanal truffle creations, dry-aged steaks, and modern European plates.",
                ImageUrl = "assets/images/restaurant-1.jpg",
                Cuisine = "Modern European • Artisan Burgers",
                Rating = 4.9m,
                ReviewCount = 1420,
                DeliveryTime = "25-30 mins",
                DeliveryFee = 1.99m,
                MinimumOrder = 15.00m,
                IsOpen = true,
                IsFeatured = true,
                Badge = "Chef's Pick",
                Address = "428 W Broadway, SoHo, NY 10012",
                Phone = "+1 (212) 555-0142"
            },
            new()
            {
                Name = "Saffron & Wood Trattoria",
                Slug = "saffron-wood-trattoria",
                Description = "Artisanal pasta handcrafted daily with imported Italian grains.",
                ImageUrl = "assets/images/restaurant-2.jpg",
                Cuisine = "Italian & Truffle",
                Rating = 4.8m,
                ReviewCount = 980,
                DeliveryTime = "30-40 mins",
                DeliveryFee = 0.00m,
                MinimumOrder = 25.00m,
                IsOpen = true,
                IsFeatured = true,
                Badge = "Popular",
                Address = "78 Grand St, New York, NY 10013",
                Phone = "+1 (212) 555-0188"
            },
            new()
            {
                Name = "Kyoto Smokehouse & Ramen",
                Slug = "kyoto-smokehouse-ramen",
                Description = "Traditional rich tonkotsu broth simmered for 18 hours with charred chashu.",
                ImageUrl = "assets/images/restaurant-3.jpg",
                Cuisine = "Japanese & Ramen",
                Rating = 4.7m,
                ReviewCount = 1150,
                DeliveryTime = "35-45 mins",
                DeliveryFee = 2.49m,
                MinimumOrder = 20.00m,
                IsOpen = true,
                IsFeatured = false,
                Badge = "Trending",
                Address = "112 Prince St, New York, NY 10012",
                Phone = "+1 (212) 555-0177"
            },
            new()
            {
                Name = "Green Glow Organic Bowls",
                Slug = "green-glow-organic-bowls",
                Description = "Farm-to-table organic macro bowls, cold-pressed elixirs, and keto treats.",
                ImageUrl = "assets/images/restaurant-4.jpg",
                Cuisine = "Healthy & Organic",
                Rating = 4.9m,
                ReviewCount = 640,
                DeliveryTime = "20-25 mins",
                DeliveryFee = 1.49m,
                MinimumOrder = 12.00m,
                IsOpen = true,
                IsFeatured = false,
                Badge = "Healthy Choice",
                Address = "55 Mercer St, New York, NY 10013",
                Phone = "+1 (212) 555-0133"
            },
            new()
            {
                Name = "Sweet Velvet Patisserie",
                Slug = "sweet-velvet-patisserie",
                Description = "French gourmet macarons, chocolate éclairs, and artisan croissants.",
                ImageUrl = "assets/images/restaurant-5.jpg",
                Cuisine = "Bakery & Desserts",
                Rating = 4.9m,
                ReviewCount = 820,
                DeliveryTime = "20-30 mins",
                DeliveryFee = 1.99m,
                MinimumOrder = 10.00m,
                IsOpen = true,
                IsFeatured = true,
                Badge = "Sweet Tooth",
                Address = "180 Spring St, New York, NY 10012",
                Phone = "+1 (212) 555-0155"
            }
        };

        await _context.Restaurants.AddRangeAsync(restaurants);
        await _context.SaveChangesAsync();
    }

    private async Task SeedFoodsAsync()
    {
        if (await _context.Foods.AnyAsync()) return;

        var truffleRoom = await _context.Restaurants.FirstAsync(r => r.Slug == "the-truffle-room");
        var saffronWood = await _context.Restaurants.FirstAsync(r => r.Slug == "saffron-wood-trattoria");
        var kyotoSmokehouse = await _context.Restaurants.FirstAsync(r => r.Slug == "kyoto-smokehouse-ramen");
        var greenGlow = await _context.Restaurants.FirstAsync(r => r.Slug == "green-glow-organic-bowls");
        var sweetVelvet = await _context.Restaurants.FirstAsync(r => r.Slug == "sweet-velvet-patisserie");

        var burgersCat = await _context.Categories.FirstAsync(c => c.Slug == "burgers");
        var pizzaCat = await _context.Categories.FirstAsync(c => c.Slug == "artisan-pizzas");
        var asianCat = await _context.Categories.FirstAsync(c => c.Slug == "asian-noodles");
        var healthyCat = await _context.Categories.FirstAsync(c => c.Slug == "healthy-bowls");
        var dessertsCat = await _context.Categories.FirstAsync(c => c.Slug == "desserts-bakeries");

        var foods = new List<Food>
        {
            new()
            {
                RestaurantId = truffleRoom.Id,
                CategoryId = burgersCat.Id,
                Name = "Wagyu Truffle Smash",
                Slug = "wagyu-truffle-smash",
                Description = "Double American wagyu beef patties, black truffle aioli, aged Gruyère, brioche bun",
                Price = 16.50m,
                ImageUrl = "assets/images/dish-1.jpg",
                Rating = 4.9m,
                ReviewCount = 312,
                PreparationTime = "15 mins",
                IsAvailable = true,
                IsPopular = true,
                Dietary = "Halal Option",
                Calories = 780,
                Ingredients = "Wagyu Beef, Brioche Bun, Truffle Aioli, Gruyère, Caramelized Onions"
            },
            new()
            {
                RestaurantId = saffronWood.Id,
                CategoryId = pizzaCat.Id,
                Name = "Black Truffle Tagliatelle",
                Slug = "black-truffle-tagliatelle",
                Description = "Handmade tagliatelle, cultured butter, shaved fresh black Norcia truffle, Parmigiano Reggiano 24-month",
                Price = 22.00m,
                ImageUrl = "assets/images/dish-2.jpg",
                Rating = 4.9m,
                ReviewCount = 245,
                PreparationTime = "20 mins",
                IsAvailable = true,
                IsPopular = true,
                Dietary = "Vegetarian",
                Calories = 620,
                Ingredients = "Semolina Tagliatelle, French Butter, Fresh Black Truffle, 24M Parmigiano"
            },
            new()
            {
                RestaurantId = kyotoSmokehouse.Id,
                CategoryId = asianCat.Id,
                Name = "Smoked Chashu Tonkotsu Ramen",
                Slug = "smoked-chashu-tonkotsu-ramen",
                Description = "18-hour pork bone broth, hickory-smoked pork belly, marinated ajitsuke egg, wood ear mushrooms, handmade noodles",
                Price = 17.50m,
                ImageUrl = "assets/images/dish-3.jpg",
                Rating = 4.8m,
                ReviewCount = 410,
                PreparationTime = "15 mins",
                IsAvailable = true,
                IsPopular = true,
                Dietary = null,
                Calories = 850,
                Ingredients = "Tonkotsu Broth, Ramen Noodles, Pork Belly, Ajitsuke Egg, Scallions, Nori"
            },
            new()
            {
                RestaurantId = greenGlow.Id,
                CategoryId = healthyCat.Id,
                Name = "Superfood Green Glow Bowl",
                Slug = "superfood-green-glow-bowl",
                Description = "Wild rice, Tuscan kale, avocado, edamame, roasted sweet potatoes, tahini ginger drizzle",
                Price = 14.50m,
                ImageUrl = "assets/images/dish-4.jpg",
                Rating = 4.9m,
                ReviewCount = 180,
                PreparationTime = "10 mins",
                IsAvailable = true,
                IsPopular = true,
                Dietary = "Vegan, Gluten-Free",
                Calories = 450,
                Ingredients = "Wild Rice, Kale, Avocado, Edamame, Sweet Potato, Tahini"
            },
            new()
            {
                RestaurantId = sweetVelvet.Id,
                CategoryId = dessertsCat.Id,
                Name = "Raspberry Pistachio Tart",
                Slug = "raspberry-pistachio-tart",
                Description = "Crisp almond tart shell filled with Sicilian pistachio ganache and topped with fresh organic raspberries",
                Price = 8.50m,
                ImageUrl = "assets/images/dish-5.jpg",
                Rating = 4.9m,
                ReviewCount = 195,
                PreparationTime = "5 mins",
                IsAvailable = true,
                IsPopular = true,
                Dietary = "Vegetarian",
                Calories = 380,
                Ingredients = "Almond Flour, Pistachio Paste, Fresh Raspberries, White Chocolate"
            }
        };

        await _context.Foods.AddRangeAsync(foods);
        await _context.SaveChangesAsync();
    }

    private async Task SeedAddressesAsync()
    {
        if (await _context.Addresses.AnyAsync()) return;

        var address = new Address
        {
            UserId = CustomerUserId,
            Label = "Home",
            RecipientName = "Elena Rostova",
            Phone = "+1 (212) 555-0199",
            Street = "244 Madison Ave",
            Building = "The Madison Loft",
            Apartment = "Suite 8B",
            City = "New York, NY 10016",
            Area = "Manhattan",
            DeliveryNotes = "Ring bell #8B or leave with door attendant",
            IsDefault = true
        };

        await _context.Addresses.AddAsync(address);
        await _context.SaveChangesAsync();
    }

    private async Task SeedOrdersAsync()
    {
        if (await _context.Orders.AnyAsync()) return;

        var truffleRoom = await _context.Restaurants.FirstAsync(r => r.Slug == "the-truffle-room");
        var saffronWood = await _context.Restaurants.FirstAsync(r => r.Slug == "saffron-wood-trattoria");
        var wagyuSmash = await _context.Foods.FirstAsync(f => f.Slug == "wagyu-truffle-smash");
        var trufflePasta = await _context.Foods.FirstAsync(f => f.Slug == "black-truffle-tagliatelle");

        var order1 = new Order
        {
            OrderNumber = "FR-98214",
            UserId = CustomerUserId,
            RestaurantId = truffleRoom.Id,
            RestaurantName = truffleRoom.Name,
            Subtotal = 33.00m,
            DeliveryFee = 0.00m,
            Discount = 6.60m,
            Tax = 2.34m,
            Total = 28.74m,
            Status = OrderStatus.Preparing,
            PaymentMethod = PaymentMethod.Card,
            ShippingStreet = "244 Madison Ave",
            ShippingBuilding = "The Madison Loft",
            ShippingApartment = "Suite 8B",
            ShippingCity = "New York, NY 10016",
            ShippingArea = "Manhattan",
            ShippingPhone = "+1 (212) 555-0199",
            ShippingDeliveryNotes = "Ring bell #8B",
            CourierId = CourierUserId,
            CourierName = "David Kim",
            CourierPhone = "+1 (212) 555-0182",
            CourierVehicleType = "Electric Cargo Scooter #12",
            Items =
            [
                new OrderItem
                {
                    FoodId = wagyuSmash.Id,
                    FoodName = "Wagyu Truffle Smash",
                    FoodImage = "assets/images/dish-1.jpg",
                    UnitPrice = 16.50m,
                    Quantity = 2,
                    TotalPrice = 33.00m
                }
            ]
        };

        var order2 = new Order
        {
            OrderNumber = "FR-97103",
            UserId = CustomerUserId,
            RestaurantId = saffronWood.Id,
            RestaurantName = saffronWood.Name,
            Subtotal = 44.00m,
            DeliveryFee = 0.00m,
            Discount = 0.00m,
            Tax = 4.40m,
            Total = 48.40m,
            Status = OrderStatus.Delivered,
            PaymentMethod = PaymentMethod.CashOnDelivery,
            ShippingStreet = "244 Madison Ave",
            ShippingBuilding = "The Madison Loft",
            ShippingApartment = "Suite 8B",
            ShippingCity = "New York, NY 10016",
            ShippingArea = "Manhattan",
            ShippingPhone = "+1 (212) 555-0199",
            ShippingDeliveryNotes = "Ring bell #8B",
            CourierId = CourierUserId,
            CourierName = "David Kim",
            CourierPhone = "+1 (212) 555-0182",
            CourierVehicleType = "Electric Cargo Scooter #12",
            DeliveredAtUtc = DateTime.UtcNow.AddHours(-4),
            Items =
            [
                new OrderItem
                {
                    FoodId = trufflePasta.Id,
                    FoodName = "Black Truffle Tagliatelle",
                    FoodImage = "assets/images/dish-2.jpg",
                    UnitPrice = 22.00m,
                    Quantity = 2,
                    TotalPrice = 44.00m
                }
            ]
        };

        await _context.Orders.AddRangeAsync([order1, order2]);
        await _context.SaveChangesAsync();
    }

    private async Task SeedNotificationsAsync()
    {
        if (await _context.Notifications.AnyAsync()) return;

        var notifications = new List<Notification>
        {
            new()
            {
                UserId = CustomerUserId,
                Title = "Order Confirmed!",
                Message = "Your order FR-98214 from The Truffle Room has been received and is being prepared.",
                Type = "order",
                IsRead = false,
                Link = "/pages/account/order-tracking.html?id=FR-98214"
            },
            new()
            {
                UserId = CustomerUserId,
                Title = "Flash Promo: 20% OFF",
                Message = "Use code FOODRUN20 on all artisanal pasta dishes today!",
                Type = "promo",
                IsRead = true,
                Link = "/pages/food/search.html?category=pasta"
            },
            new()
            {
                UserId = CustomerUserId,
                Title = "Welcome to FoodRun!",
                Message = "Explore top gourmet restaurants and chef specials in your neighborhood.",
                Type = "info",
                IsRead = true,
                Link = "/pages/restaurants/index.html"
            }
        };

        await _context.Notifications.AddRangeAsync(notifications);
        await _context.SaveChangesAsync();
    }
}
