using System.Net;
using System.Text.Json;
using System.Text.Json.Serialization;
using FoodRun.API.Contracts.Responses;
using FoodRun.Application.Common.Exceptions;
using Microsoft.EntityFrameworkCore;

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
            NotFoundException or KeyNotFoundException => (
                HttpStatusCode.NotFound,
                exception.Message),

            ForbiddenException => (
                HttpStatusCode.Forbidden,
                exception.Message),

            UnauthorizedAccessException => (
                HttpStatusCode.Unauthorized,
                exception.Message),

            ConflictException => (
                HttpStatusCode.Conflict,
                exception.Message),

            DbUpdateException => (
                HttpStatusCode.Conflict,
                "The operation could not be completed because the record is referenced by or conflicts with existing data."),

            ArgumentException or InvalidOperationException or BadHttpRequestException or FormatException => (
                HttpStatusCode.BadRequest,
                exception.Message),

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
}
