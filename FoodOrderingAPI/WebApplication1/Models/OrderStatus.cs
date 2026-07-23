namespace FoodOrderingAPI.Models;

public enum OrderStatus
{
    Pending = 1,
    Preparing,
    Ready,
    Completed,
    Cancelled
}