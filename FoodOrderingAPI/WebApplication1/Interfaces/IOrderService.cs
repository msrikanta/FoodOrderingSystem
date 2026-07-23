using FoodOrderingAPI.DTOs.Order;
using FoodOrderingAPI.Models;

namespace FoodOrderingAPI.Interfaces;

public interface IOrderService
{
    Task<OrderDto> PlaceOrderAsync(string userId);

    Task<List<OrderDto>> GetMyOrdersAsync(string userId);

    Task<List<OrderDto>> GetAllOrdersAsync();

    Task<bool> UpdateStatusAsync(int orderId, OrderStatus status);
}
