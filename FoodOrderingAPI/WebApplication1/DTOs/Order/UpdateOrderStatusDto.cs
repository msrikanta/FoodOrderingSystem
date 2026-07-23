using FoodOrderingAPI.Models;

namespace FoodOrderingAPI.DTOs.Order;

public class UpdateOrderStatusDto
{
    public OrderStatus Status { get; set; }
}