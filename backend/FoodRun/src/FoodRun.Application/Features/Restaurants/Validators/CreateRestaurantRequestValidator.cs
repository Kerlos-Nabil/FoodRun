using FluentValidation;
using FoodRun.Application.Features.Restaurants.Dtos;

namespace FoodRun.Application.Features.Restaurants.Validators;

public class CreateRestaurantRequestValidator : AbstractValidator<CreateRestaurantRequest>
{
    public CreateRestaurantRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Restaurant name is required.")
            .MaximumLength(150).WithMessage("Restaurant name cannot exceed 150 characters.");

        RuleFor(x => x.Cuisine)
            .NotEmpty().WithMessage("Cuisine is required.")
            .MaximumLength(100).WithMessage("Cuisine cannot exceed 100 characters.");

        RuleFor(x => x.Address)
            .NotEmpty().WithMessage("Address is required.")
            .MaximumLength(300).WithMessage("Address cannot exceed 300 characters.");

        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Phone is required.")
            .MaximumLength(50).WithMessage("Phone cannot exceed 50 characters.");

        RuleFor(x => x.DeliveryFee)
            .GreaterThanOrEqualTo(0).WithMessage("Delivery fee cannot be negative.");

        RuleFor(x => x.MinimumOrder)
            .GreaterThanOrEqualTo(0).WithMessage("Minimum order cannot be negative.");
    }
}
