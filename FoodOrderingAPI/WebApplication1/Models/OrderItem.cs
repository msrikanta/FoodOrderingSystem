namespace FoodOrderingAPI.Models;

public class OrderItem : BaseEntity
{
    public int OrderId { get; set; }

    public Order Order { get; set; } = null!;

    public int FoodItemId { get; set; }

    public FoodItem FoodItem { get; set; } = null!;

    public int Quantity { get; set; }

    public decimal Price { get; set; }
}