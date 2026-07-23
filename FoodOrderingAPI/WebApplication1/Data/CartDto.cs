namespace FoodOrderingAPI.DTOs.Cart;

public class CartDto
{
    public List<CartItemDto> Items { get; set; } = new();

    public decimal GrandTotal { get; set; }
}