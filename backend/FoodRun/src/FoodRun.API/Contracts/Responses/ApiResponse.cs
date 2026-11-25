namespace FoodRun.API.Contracts.Responses;

public class ApiResponse<T>
{
    public bool Success { get; set; } = true;
    public T? Data { get; set; }

    public static ApiResponse<T> Ok(T data) => new() { Success = true, Data = data };
}
