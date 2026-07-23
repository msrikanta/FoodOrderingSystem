using System.ComponentModel.DataAnnotations;

namespace FoodOrderingAPI.DTOs.Food;

public class UpdateFoodDto
{
    [Required]
    public string Name { get; set; } = "";

    [Required]
    public string Description { get; set; } = "";

    [Range(1, 100000)]
    public decimal Price { get; set; }

    public bool IsAvailable { get; set; }

    public int CategoryId { get; set; }
}