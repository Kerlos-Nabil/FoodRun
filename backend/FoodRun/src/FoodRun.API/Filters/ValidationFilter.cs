using System.Text.Json;
using FluentValidation;
using FoodRun.API.Contracts.Responses;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace FoodRun.API.Filters;

/// <summary>
/// Action filter that automatically discovers and executes any registered FluentValidation
/// IValidator for incoming action arguments, returning a structured 400 Bad Request on failure.
/// </summary>
public class ValidationFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        foreach (var (_, argument) in context.ActionArguments)
        {
            if (argument is null)
            {
                continue;
            }

            var argumentType = argument.GetType();
            if (argumentType.IsValueType || argumentType == typeof(string) || argumentType == typeof(CancellationToken))
            {
                continue;
            }

            var validatorType = typeof(IValidator<>).MakeGenericType(argumentType);
            if (context.HttpContext.RequestServices.GetService(validatorType) is IValidator validator)
            {
                var validationContextType = typeof(ValidationContext<>).MakeGenericType(argumentType);
                var validationContext = (IValidationContext)Activator.CreateInstance(validationContextType, argument)!;

                var validationResult = await validator.ValidateAsync(validationContext, context.HttpContext.RequestAborted);

                if (!validationResult.IsValid)
                {
                    var errors = validationResult.Errors
                        .GroupBy(e => e.PropertyName)
                        .ToDictionary(
                            g => string.IsNullOrWhiteSpace(g.Key)
                                ? "model"
                                : string.Join('.', g.Key.Split('.').Select(JsonNamingPolicy.CamelCase.ConvertName)),
                            g => g.Select(e => e.ErrorMessage).Distinct().ToArray()
                        );

                    var errorMessage = string.Join(" ", validationResult.Errors.Select(e => e.ErrorMessage).Distinct());
                    context.Result = new BadRequestObjectResult(ErrorResponse.Create(errorMessage, errors));
                    return;
                }
            }
        }

        await next();
    }
}
