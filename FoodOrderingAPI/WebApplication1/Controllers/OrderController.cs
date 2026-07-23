using System.Security.Claims;
using FoodOrderingAPI.DTOs.Order;
using FoodOrderingAPI.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodOrderingAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrderController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrderController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    private string GetUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    }

    [HttpPost]
    public async Task<IActionResult> PlaceOrder()
    {
        var order = await _orderService.PlaceOrderAsync(GetUserId());

        return Ok(order);
    }

    [HttpGet("my-orders")]
    public async Task<IActionResult> GetMyOrders()
    {
        return Ok(await _orderService.GetMyOrdersAsync(GetUserId()));
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAllOrders()
    {
        return Ok(await _orderService.GetAllOrdersAsync());
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{orderId}/status")]
    public async Task<IActionResult> UpdateStatus(
        int orderId,
        UpdateOrderStatusDto dto)
    {
        var result = await _orderService.UpdateStatusAsync(orderId, dto.Status);

        if (!result)
            return NotFound();

        return Ok(new
        {
            message = "Order status updated successfully."
        });
    }
}