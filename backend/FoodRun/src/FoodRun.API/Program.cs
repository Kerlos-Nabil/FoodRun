using FoodRun.API.Extensions;
using FoodRun.API.Middleware;
using FoodRun.Application;
using FoodRun.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// 1. Add Onion Architecture layer services
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(builder.Configuration);

// 2. Add API controllers & documentation
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddSwaggerDocumentation();
builder.Services.AddFoodRunCors(builder.Configuration);

var app = builder.Build();

// 3. Global Exception Handling Middleware (Centrally intercepts all errors)
app.UseMiddleware<GlobalExceptionHandlingMiddleware>();

// 4. OpenAPI / Swagger Documentation
if (app.Environment.IsDevelopment())
{
    app.UseSwaggerDocumentation();
}

// 5. Routing, CORS, Authentication & Authorization
app.UseHttpsRedirection();
app.UseRouting();

app.UseCors(CorsExtensions.PolicyName);

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGet("/", () => Results.Redirect("/swagger"));

// 6. Database Seeding (Runs automatically if DB is connected)
using (var scope = app.Services.CreateScope())
{
    var seeder = scope.ServiceProvider.GetRequiredService<FoodRun.Infrastructure.Persistence.DataSeed.FoodRunDataSeeder>();
    await seeder.SeedAllAsync();
}

app.Run();
