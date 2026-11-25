using FluentValidation;
using FoodRun.Application.Features.Addresses.Dtos;

namespace FoodRun.Application.Features.Addresses.Validators;

public class CreateAddressRequestValidator : AbstractValidator<CreateAddressRequest>
{
    public CreateAddressRequestValidator()
    {
        RuleFor(x => x.Label)
            .NotEmpty().WithMessage("Address label is required.")
            .MaximumLength(50).WithMessage("Label cannot exceed 50 characters.");

        RuleFor(x => x.RecipientName)
            .NotEmpty().WithMessage("Recipient name is required.")
            .MaximumLength(100).WithMessage("Recipient name cannot exceed 100 characters.");

        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Phone number is required.")
            .MaximumLength(30).WithMessage("Phone number cannot exceed 30 characters.");

        RuleFor(x => x.Street)
            .NotEmpty().WithMessage("Street address is required.")
            .MaximumLength(200).WithMessage("Street cannot exceed 200 characters.");

        RuleFor(x => x.Building)
            .NotEmpty().WithMessage("Building is required.")
            .MaximumLength(100).WithMessage("Building cannot exceed 100 characters.");

        RuleFor(x => x.City)
            .NotEmpty().WithMessage("City is required.")
            .MaximumLength(100).WithMessage("City cannot exceed 100 characters.");

        RuleFor(x => x.Area)
            .NotEmpty().WithMessage("Area is required.")
            .MaximumLength(100).WithMessage("Area cannot exceed 100 characters.");

        RuleFor(x => x.DeliveryNotes)
            .MaximumLength(500).WithMessage("Delivery notes cannot exceed 500 characters.");
    }
}
