namespace FoodOrderingAPI.DTOs.Cart;

public class CartItemDto
{
    public int CartItemId { get; set; }

    public int FoodItemId { get; set; }

    public string FoodName { get; set; } = "";

    public decimal Price { get; set; }

    public int Quantity { get; set; }

    public decimal Total => Price * Quantity;
}