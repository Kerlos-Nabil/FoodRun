using FoodRun.API.Contracts.Responses;
using Microsoft.AspNetCore.Mvc;

namespace FoodRun.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class BaseApiController : ControllerBase
{
    protected ActionResult<ApiResponse<T>> Success<T>(T data, int statusCode = StatusCodes.Status200OK)
    {
        return StatusCode(statusCode, ApiResponse<T>.Ok(data));
    }

    protected ActionResult<ApiResponse<string>> Success(
        string message = "Operation completed successfully.",
        int statusCode = StatusCodes.Status200OK)
    {
        return StatusCode(statusCode, ApiResponse<string>.Ok(message));
    }

    protected ActionResult<ApiResponse<T>> Created<T>(string actionName, object? routeValues, T data)
    {
        return CreatedAtAction(actionName, routeValues, ApiResponse<T>.Ok(data));
    }
}
