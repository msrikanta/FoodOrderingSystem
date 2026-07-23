using FluentValidation;
using FoodOrderingAPI.DTOs.Category;

namespace FoodOrderingAPI.Validators;

public class CreateCategoryValidator
    : AbstractValidator<CreateCategoryDto>
{
    public CreateCategoryValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(100);
    }
}