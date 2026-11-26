using FoodRun.API.Contracts.Responses;
using FoodRun.Application.Common.Constants;
using FoodRun.Application.Common.Models;
using FoodRun.Application.Features.Foods;
using FoodRun.Application.Features.Foods.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodRun.API.Controllers;

public class FoodsController : BaseApiController
{
    private readonly IFoodService _foodService;

    public FoodsController(IFoodService foodService)
    {
        _foodService = foodService;
    }

    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<IReadOnlyList<FoodDto>>), StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<IReadOnlyList<FoodDto>>>> GetAll(
        [FromQuery] FoodFilterParams filterParams,
        CancellationToken cancellationToken = default)
    {
        var result = await _foodService.GetAllAsync(filterParams, cancellationToken);
        return Success(result.Items);
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ApiResponse<FoodDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<FoodDto>>> GetById(
        string id,
        CancellationToken cancellationToken = default)
    {
        // Support lookup by Guid or by slug string
        if (Guid.TryParse(id, out var guidId))
        {
            var byId = await _foodService.GetByIdAsync(guidId, cancellationToken);
            return Success(byId);
        }

        var bySlug = await _foodService.GetBySlugAsync(id, cancellationToken);
        return Success(bySlug);
    }

    [HttpPost]
    [Authorize(Roles = AppRoles.Admin)]
    [ProducesResponseType(typeof(ApiResponse<FoodDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<FoodDto>>> Create(
        [FromBody] CreateFoodRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _foodService.CreateAsync(request, cancellationToken);
        return Created(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = AppRoles.Admin)]
    [ProducesResponseType(typeof(ApiResponse<FoodDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponse), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ApiResponse<FoodDto>>> Update(
        Guid id,
        [FromBody] UpdateFoodRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = await _foodService.UpdateAsync(id, request, cancellationToken);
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
        await _foodService.DeleteAsync(id, cancellationToken);
        return Success("Food item deleted successfully.");
    }
}
