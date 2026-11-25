using FluentValidation;
using FoodRun.Application.Features.Foods.Dtos;

namespace FoodRun.Application.Features.Foods.Validators;

public class CreateFoodRequestValidator : AbstractValidator<CreateFoodRequest>
{
    public CreateFoodRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Food name is required.")
            .MaximumLength(150).WithMessage("Food name cannot exceed 150 characters.");

        RuleFor(x => x.RestaurantId)
            .NotEmpty().WithMessage("Restaurant is required.");

        RuleFor(x => x.CategoryId)
            .NotEmpty().WithMessage("Category is required.");

        RuleFor(x => x.Price)
            .GreaterThan(0).WithMessage("Price must be greater than zero.");

        RuleFor(x => x.Description)
            .MaximumLength(1000).WithMessage("Description cannot exceed 1000 characters.");
    }
}
