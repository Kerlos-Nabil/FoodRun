using FoodRun.API.Contracts.Responses;
using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Restaurants;
using FoodRun.Application.Features.Restaurants.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodRun.API.Controllers;

public class RestaurantsController : BaseApiController
{
    private readonly IRestaurantService _restaurantService;

    public RestaurantsController(IRestaurantService restaurantService)
    {
        _restaurantService = restaurantService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<RestaurantSummaryDto>>>> GetAll(
        [FromQuery] RestaurantFilterParams filterParams,
        CancellationToken cancellationToken = default)
    {
        var result = await _restaurantService.GetAllAsync(filterParams, cancellationToken);
        return Success(result.Items);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<RestaurantDto>>> GetById(
        string id,
        CancellationToken cancellationToken = default)
    {
        if (int.TryParse(id, out var intId))
        {
            var byId = await _restaurantService.GetByIdAsync(intId, cancellationToken);
            return Success(byId);
        }

        var bySlug = await _restaurantService.GetBySlugAsync(id, cancellationToken);
        return Success(bySlug);
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<ActionResult<ApiResponse<RestaurantDto>>> Create(
        [FromBody] CreateRestaurantRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _restaurantService.CreateAsync(request, cancellationToken);
        return Created(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<ActionResult<ApiResponse<RestaurantDto>>> Update(
        int id,
        [FromBody] UpdateRestaurantRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _restaurantService.UpdateAsync(id, request, cancellationToken);
        return Success(result);
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = AppRoles.Admin)]
    public async Task<ActionResult<ApiResponse<string>>> Delete(
        int id,
        CancellationToken cancellationToken = default)
    {
        await _restaurantService.DeleteAsync(id, cancellationToken);
        return Success("Restaurant deleted successfully.");
    }
}
