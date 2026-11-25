using FoodRun.Application.Common.Interfaces;

namespace FoodRun.Infrastructure.Services;

public class DateTimeProvider : IDateTimeProvider
{
    public DateTime UtcNow => DateTime.UtcNow;
}
