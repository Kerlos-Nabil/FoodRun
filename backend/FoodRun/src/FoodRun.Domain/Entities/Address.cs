using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using FoodRun.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace FoodRun.Domain.Entities;

[Table("Addresses")]
[Index(nameof(UserId))]
public class Address : BaseEntity
{
    [Required]
    [MaxLength(450)]
    public string UserId { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Label { get; set; } = "Home"; // Home, Work, Other

    [Required]
    [MaxLength(100)]
    public string RecipientName { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    public string Street { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Building { get; set; } = string.Empty;

    [MaxLength(50)]
    public string? Apartment { get; set; }

    [Required]
    [MaxLength(100)]
    public string City { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Area { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? DeliveryNotes { get; set; }

    public bool IsDefault { get; set; } = false;
}
