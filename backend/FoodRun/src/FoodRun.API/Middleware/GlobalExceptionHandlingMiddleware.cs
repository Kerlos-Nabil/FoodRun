using System.Net;
using System.Text.Json;
using FoodRun.API.Contracts.Responses;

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
            KeyNotFoundException notFoundEx => (
                HttpStatusCode.NotFound,
                notFoundEx.Message),

            UnauthorizedAccessException unauthorizedAccessEx => (
                unauthorizedAccessEx.Message.Contains("permission", StringComparison.OrdinalIgnoreCase) ||
                unauthorizedAccessEx.Message.Contains("administrators", StringComparison.OrdinalIgnoreCase) ||
                unauthorizedAccessEx.Message.Contains("forbidden", StringComparison.OrdinalIgnoreCase)
                    ? HttpStatusCode.Forbidden
                    : HttpStatusCode.Unauthorized,
                unauthorizedAccessEx.Message),

            ArgumentException argumentEx => (
                HttpStatusCode.BadRequest,
                argumentEx.Message),

            InvalidOperationException invalidOpEx => (
                invalidOpEx.Message.Contains("already exists", StringComparison.OrdinalIgnoreCase)
                    ? HttpStatusCode.Conflict
                    : HttpStatusCode.BadRequest,
                invalidOpEx.Message),

            BadHttpRequestException badHttpEx => (
                HttpStatusCode.BadRequest,
                badHttpEx.Message),

            FormatException formatEx => (
                HttpStatusCode.BadRequest,
                formatEx.Message),

            _ => (
                HttpStatusCode.InternalServerError,
                exception.Message)
        };

        if (statusCode == HttpStatusCode.InternalServerError)
        {
            _logger.LogError(exception, "Unhandled exception occurred while processing HTTP request {Method} {Path}: {Message}",
                context.Request.Method, context.Request.Path, exception.Message);
        }
        else
        {
            _logger.LogWarning("Handled application exception ({StatusCode}) for {Method} {Path}: {Message}",
                (int)statusCode, context.Request.Method, context.Request.Path, message);
        }

        if (context.Response.HasStarted)
        {
            _logger.LogWarning("The response has already started, cannot write error response for {Method} {Path}",
                context.Request.Method, context.Request.Path);
            return;
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var response = ErrorResponse.Create(message);
        var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

        await context.Response.WriteAsync(JsonSerializer.Serialize(response, options));
    }
}
