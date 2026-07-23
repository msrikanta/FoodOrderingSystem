namespace FoodOrderingAPI.Models;

public class CartItem : BaseEntity
{
    public string UserId { get; set; } = "";

    public ApplicationUser User { get; set; } = null!;

    public int FoodItemId { get; set; }

    public FoodItem FoodItem { get; set; } = null!;

    public int Quantity { get; set; }
}