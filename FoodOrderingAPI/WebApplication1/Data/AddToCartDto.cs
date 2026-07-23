using System.ComponentModel.DataAnnotations;

namespace FoodOrderingAPI.DTOs.Cart;

public class AddToCartDto
{
    [Required]
    public int FoodItemId { get; set; }

    [Range(1, 100)]
    public int Quantity { get; set; }
}