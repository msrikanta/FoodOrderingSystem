using System.Security.Claims;
using FoodOrderingAPI.DTOs.Cart;
using FoodOrderingAPI.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FoodOrderingAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }

    private string GetUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    }

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var cart = await _cartService.GetCartAsync(GetUserId());

        return Ok(cart);
    }

    [HttpPost]
    public async Task<IActionResult> AddToCart(AddToCartDto dto)
    {
        await _cartService.AddToCartAsync(GetUserId(), dto);

        return Ok(new
        {
            message = "Item added to cart."
        });
    }

    [HttpPut("{cartItemId}")]
    public async Task<IActionResult> UpdateQuantity(int cartItemId, UpdateCartDto dto)
    {
        var result = await _cartService.UpdateQuantityAsync(
            GetUserId(),
            cartItemId,
            dto.Quantity);

        if (!result)
            return NotFound();

        return Ok(new
        {
            message = "Quantity updated."
        });
    }

    [HttpDelete("{cartItemId}")]
    public async Task<IActionResult> RemoveItem(int cartItemId)
    {
        var result = await _cartService.RemoveItemAsync(
            GetUserId(),
            cartItemId);

        if (!result)
            return NotFound();

        return Ok(new
        {
            message = "Item removed."
        });
    }

    [HttpDelete("clear")]
    public async Task<IActionResult> ClearCart()
    {
        await _cartService.ClearCartAsync(GetUserId());

        return Ok(new
        {
            message = "Cart cleared."
        });
    }
}