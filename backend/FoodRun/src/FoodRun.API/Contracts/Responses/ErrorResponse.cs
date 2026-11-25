namespace FoodRun.API.Contracts.Responses;

public class ErrorResponse
{
    public bool Success { get; set; } = false;
    public string Message { get; set; } = string.Empty;

    public static ErrorResponse Create(string message) => new() { Success = false, Message = message };
}
