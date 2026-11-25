using FoodRun.Domain.Common;

namespace FoodRun.Domain.Entities;

public class Notification : BaseEntity
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "info"; // info, order, promo, delivery
    public bool IsRead { get; set; } = false;
    public string? Link { get; set; }
}
