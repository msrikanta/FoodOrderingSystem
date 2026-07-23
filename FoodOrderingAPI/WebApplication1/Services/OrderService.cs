using FoodOrderingAPI.Data;
using FoodOrderingAPI.DTOs.Order;
using FoodOrderingAPI.Interfaces;
using FoodOrderingAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace FoodOrderingAPI.Services;

public class OrderService : IOrderService
{
    private readonly ApplicationDbContext _context;

    public OrderService(ApplicationDbContext context)
    {
        _context = context;
    }
    public async Task<OrderDto> PlaceOrderAsync(string userId)
    {
        var cartItems = await _context.CartItems
            .Include(c => c.FoodItem)
            .Where(c => c.UserId == userId)
            .ToListAsync();

        if (!cartItems.Any())
            throw new Exception("Cart is empty.");

        var order = new Order
        {
            UserId = userId,
            Status = OrderStatus.Pending,
            OrderDate = DateTime.UtcNow,
            TotalAmount = 0
        };

        _context.Orders.Add(order);

        await _context.SaveChangesAsync();

        decimal total = 0;

        foreach (var item in cartItems)
        {
            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                FoodItemId = item.FoodItemId,
                Quantity = item.Quantity,
                Price = item.FoodItem.Price
            };

            total += item.Quantity * item.FoodItem.Price;

            _context.OrderItems.Add(orderItem);
        }

        order.TotalAmount = total;

        _context.CartItems.RemoveRange(cartItems);

        await _context.SaveChangesAsync();

        return await GetOrderByIdAsync(order.Id);
    }
    private async Task<OrderDto> GetOrderByIdAsync(int orderId)
    {
        var order = await _context.Orders
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.FoodItem)
            .FirstAsync(o => o.Id == orderId);

        return new OrderDto
        {
            OrderId = order.Id,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            Items = order.OrderItems.Select(i => new OrderItemDto
            {
                FoodItemId = i.FoodItemId,
                FoodName = i.FoodItem.Name,
                Price = i.Price,
                Quantity = i.Quantity
            }).ToList()
        };
    }
    public async Task<List<OrderDto>> GetMyOrdersAsync(string userId)
    {
        var orders = await _context.Orders
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.FoodItem)
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

        return orders.Select(order => new OrderDto
        {
            OrderId = order.Id,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            Items = order.OrderItems.Select(item => new OrderItemDto
            {
                FoodItemId = item.FoodItemId,
                FoodName = item.FoodItem.Name,
                Price = item.Price,
                Quantity = item.Quantity
            }).ToList()
        }).ToList();
    }
    public async Task<List<OrderDto>> GetAllOrdersAsync()
    {
        var orders = await _context.Orders
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.FoodItem)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

        return orders.Select(order => new OrderDto
        {
            OrderId = order.Id,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            Items = order.OrderItems.Select(item => new OrderItemDto
            {
                FoodItemId = item.FoodItemId,
                FoodName = item.FoodItem.Name,
                Price = item.Price,
                Quantity = item.Quantity
            }).ToList()
        }).ToList();
    }
    public async Task<bool> UpdateStatusAsync(int orderId, OrderStatus status)
    {
        var order = await _context.Orders.FindAsync(orderId);

        if (order == null)
            return false;

        order.Status = status;
        order.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return true;
    }
}






    


