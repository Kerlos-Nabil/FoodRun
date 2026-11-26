using System.Net;
using System.Text.Json;
using FoodRun.API.Contracts.Responses;
using FoodRun.Application.Common.Exceptions;
using FoodRun.Domain.Exceptions;

namespace FoodRun.API.Middleware;

public class GlobalExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;

    public GlobalExceptionHandlingMiddleware(RequestDelegate next, ILogger<GlobalExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested)
        {
            _logger.LogDebug("Request {Method} {Path} was canceled by the client",
                context.Request.Method, context.Request.Path);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, message) = exception switch
        {
            ValidationException validationEx => (
                HttpStatusCode.BadRequest,
                validationEx.Errors.Any()
                    ? string.Join(" ", validationEx.Errors.Select(e => $"{e.Key}: {string.Join(", ", e.Value)}"))
                    : validationEx.Message),

            DomainException domainEx => (
                HttpStatusCode.BadRequest,
                domainEx.Message),

            UnauthorizedException unauthorizedEx => (
                HttpStatusCode.Unauthorized,
                unauthorizedEx.Message),

            UnauthorizedAccessException unauthorizedAccessEx => (
                HttpStatusCode.Unauthorized,
                unauthorizedAccessEx.Message),

            ForbiddenException forbiddenEx => (
                HttpStatusCode.Forbidden,
                forbiddenEx.Message),

            NotFoundException notFoundEx => (
                HttpStatusCode.NotFound,
                notFoundEx.Message),

            ConflictException conflictEx => (
                HttpStatusCode.Conflict,
                conflictEx.Message),

            _ => (
                HttpStatusCode.InternalServerError,
                "An unexpected error occurred. Please try again later.")
        };

        if (statusCode == HttpStatusCode.InternalServerError)
        {
            _logger.LogError(exception, "An unhandled exception occurred while processing HTTP request {Method} {Path}",
                context.Request.Method, context.Request.Path);
        }
        else
        {
            _logger.LogWarning("Handled application exception ({StatusCode}) for {Method} {Path}: {Message}",
                (int)statusCode, context.Request.Method, context.Request.Path, message);
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var response = ErrorResponse.Create(message);
        var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

        await context.Response.WriteAsync(JsonSerializer.Serialize(response, options));
    }
}
