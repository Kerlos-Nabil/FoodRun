using FluentValidation;
using FoodRun.Application.Features.Orders.Dtos;

namespace FoodRun.Application.Features.Orders.Validators;

public class UpdateOrderStatusRequestValidator : AbstractValidator<UpdateOrderStatusRequest>
{
    public UpdateOrderStatusRequestValidator()
    {
        RuleFor(x => x.Status)
            .IsInEnum().WithMessage("Invalid order status.");

        When(x => x.Courier != null, () =>
        {
            RuleFor(x => x.Courier!.Name)
                .NotEmpty().WithMessage("Courier name is required when assigning courier.")
                .MaximumLength(100).WithMessage("Courier name cannot exceed 100 characters.");

            RuleFor(x => x.Courier!.Phone)
                .NotEmpty().WithMessage("Courier phone is required when assigning courier.")
                .MaximumLength(30).WithMessage("Courier phone cannot exceed 30 characters.");
        });
    }
}
