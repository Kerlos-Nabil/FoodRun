using System.Text.Json;
using System.Text.Json.Serialization;
using FoodRun.API.Contracts.Responses;
using FoodRun.API.Extensions;
using FoodRun.API.Filters;
using FoodRun.API.Middleware;
using FoodRun.Application;
using FoodRun.Infrastructure;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);

// 1. Add Onion Architecture layer services
builder.Services.AddApplicationServices();
builder.Services.AddInfrastructureServices(builder.Configuration);

// 2. Add API controllers & documentation with automatic FluentValidation
builder.Services.AddControllers(options =>
    {
        options.Filters.Add<ValidationFilter>();
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    });

builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var errors = context.ModelState
            .Where(e => e.Value?.Errors.Count > 0)
            .ToDictionary(
                kvp => JsonNamingPolicy.CamelCase.ConvertName(kvp.Key),
                kvp => kvp.Value!.Errors.Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? e.Exception?.Message ?? "Invalid value." : e.ErrorMessage).ToArray()
            );

        var errorMessages = errors.Values.SelectMany(v => v).Where(m => !string.IsNullOrWhiteSpace(m));
        var message = string.Join(" ", errorMessages);
        if (string.IsNullOrWhiteSpace(message))
        {
            message = "One or more validation errors occurred.";
        }
        return new BadRequestObjectResult(ErrorResponse.Create(message, errors));
    };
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
