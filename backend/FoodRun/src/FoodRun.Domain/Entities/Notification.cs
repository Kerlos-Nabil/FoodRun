using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using FoodRun.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Domain.Entities;

[Table("Notifications")]
[Index(nameof(UserId))]
public class Notification : BaseEntity
{
    [Required]
    [MaxLength(450)]
    public string UserId { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [MaxLength(500)]
    public string Message { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Type { get; set; } = "info"; // info, order, promo, delivery

    public bool IsRead { get; set; } = false;

    [MaxLength(250)]
    public string? Link { get; set; }
}
