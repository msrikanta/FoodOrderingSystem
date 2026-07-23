using System.ComponentModel.DataAnnotations;

namespace FoodOrderingAPI.DTOs.Cart;

public class UpdateCartDto
{
    [Range(1, 100)]
    public int Quantity { get; set; }
}