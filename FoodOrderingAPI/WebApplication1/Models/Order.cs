namespace FoodOrderingAPI.Models;

public class Order : BaseEntity
{
    public string UserId { get; set; } = string.Empty;

    public ApplicationUser User { get; set; } = null!;

    public decimal TotalAmount { get; set; }

    public DateTime OrderDate { get; set; } = DateTime.UtcNow;

    public OrderStatus Status { get; set; }
        = OrderStatus.Pending;

    public ICollection<OrderItem> OrderItems { get; set; }
        = new List<OrderItem>();
}