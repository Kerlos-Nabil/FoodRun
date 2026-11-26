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
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<RestaurantSummaryDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<RestaurantSummaryDto>>>> GetAll(
        [FromQuery] RestaurantFilterParams filterParams,
        CancellationToken cancellationToken = default)
    {
        var result = await _restaurantService.GetAllAsync(filterParams, cancellationToken);
        return Success(result.Items);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<RestaurantDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<RestaurantDto>>> GetById(
        string id,
        CancellationToken cancellationToken = default)
    {
        // Support lookup by Guid or by slug string
        if (Guid.TryParse(id, out var guidId))
        {
            var byId = await _restaurantService.GetByIdAsync(guidId, cancellationToken);
            return Success(byId);
        }

        var bySlug = await _restaurantService.GetBySlugAsync(id, cancellationToken);
        return Success(bySlug);
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Admin)]
    [ProducesResponseType(typeof(ApiResponse<RestaurantDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<ApiResponse<RestaurantDto>>> Create(
        [FromBody] CreateRestaurantRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _restaurantService.CreateAsync(request, cancellationToken);
        return Created(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = AppRoles.Admin)]
    [ProducesResponseType(typeof(ApiResponse<RestaurantDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<RestaurantDto>>> Update(
        Guid id,
        [FromBody] UpdateRestaurantRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _restaurantService.UpdateAsync(id, request, cancellationToken);
        return Success(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = AppRoles.Admin)]
    [ProducesResponseType(typeof(ApiResponse<string>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<string>>> Delete(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        await _restaurantService.DeleteAsync(id, cancellationToken);
        return Success("Restaurant deleted successfully.");
    }
}
