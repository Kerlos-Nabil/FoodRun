using System.Net;
using System.Security;
using System.Text.Json;
using System.Text.Json.Serialization;
using FoodRun.API.Contracts.Responses;

namespace FoodRun.API.Middleware;

public class GlobalExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;
    private readonly IHostEnvironment _env;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    public GlobalExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionHandlingMiddleware> logger,
        IHostEnvironment env)
    {
        _next = next;
        _logger = logger;
        _env = env;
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
                IsForbidden(unauthorizedAccessEx.Message)
                    ? HttpStatusCode.Forbidden
                    : HttpStatusCode.Unauthorized,
                unauthorizedAccessEx.Message),

            SecurityException securityEx => (
                HttpStatusCode.Forbidden,
                securityEx.Message),

            ArgumentException argumentEx => (
                HttpStatusCode.BadRequest,
                argumentEx.Message),

            InvalidOperationException invalidOpEx => (
                IsConflict(invalidOpEx.Message)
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
                _env.IsDevelopment()
                    ? exception.Message
                    : "An unexpected error occurred. Please try again later.")
        };

        if (statusCode == HttpStatusCode.InternalServerError)
        {
            _logger.LogError(exception, "Unhandled server error processing HTTP {Method} {Path}: {Message}",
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
        await context.Response.WriteAsync(JsonSerializer.Serialize(response, JsonOptions));
    }

    private static bool IsForbidden(string message)
    {
        return message.Contains("permission", StringComparison.OrdinalIgnoreCase)
            || message.Contains("administrators", StringComparison.OrdinalIgnoreCase)
            || message.Contains("forbidden", StringComparison.OrdinalIgnoreCase)
            || message.Contains("couriers", StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsConflict(string message)
    {
        return message.Contains("already exists", StringComparison.OrdinalIgnoreCase)
            || message.Contains("conflict", StringComparison.OrdinalIgnoreCase)
            || message.Contains("duplicate", StringComparison.OrdinalIgnoreCase);
    }
}
