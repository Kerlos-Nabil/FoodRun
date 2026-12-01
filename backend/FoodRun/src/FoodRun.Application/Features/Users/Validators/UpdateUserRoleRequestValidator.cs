using FluentValidation;
using FoodRun.Application.Common.Constants;
using FoodRun.Application.Features.Users.Dtos;

namespace FoodRun.Application.Features.Users.Validators;

public class UpdateUserRoleRequestValidator : AbstractValidator<UpdateUserRoleRequest>
{
    public UpdateUserRoleRequestValidator()
    {
        RuleFor(x => x.Role)
            .NotEmpty().WithMessage("Role is required.")
            .Must(role => AppRoles.All.Any(r => r.Equals(role.Trim(), StringComparison.OrdinalIgnoreCase)))
            .WithMessage($"Role must be one of: {string.Join(", ", AppRoles.All)}.");
    }
}
