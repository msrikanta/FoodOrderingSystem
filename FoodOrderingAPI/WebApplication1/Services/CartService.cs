using FoodOrderingAPI.Data;
using FoodOrderingAPI.DTOs.Cart;
using FoodOrderingAPI.Interfaces;
using FoodOrderingAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace FoodOrderingAPI.Services;

public class CartService : ICartService
{
    private readonly ApplicationDbContext _context;

    public CartService(ApplicationDbContext context)
    {
        _context = context;
    }
    public async Task<CartDto> GetCartAsync(string userId)
    {
        var items = await _context.CartItems
            .Include(c => c.FoodItem)
            .Where(c => c.UserId == userId)
            .ToListAsync();

        var cart = new CartDto();

        foreach (var item in items)
        {
            cart.Items.Add(new CartItemDto
            {
                CartItemId = item.Id,
                FoodItemId = item.FoodItemId,
                FoodName = item.FoodItem.Name,
                Price = item.FoodItem.Price,
                Quantity = item.Quantity
            });
        }

        cart.GrandTotal = cart.Items.Sum(x => x.Total);

        return cart;
    }
    public async Task AddToCartAsync(string userId, AddToCartDto dto)
    {
        var food = await _context.FoodItems.FindAsync(dto.FoodItemId);

        if (food == null)
            throw new Exception("Food not found.");

        var cartItem = await _context.CartItems
            .FirstOrDefaultAsync(x =>
                x.UserId == userId &&
                x.FoodItemId == dto.FoodItemId);

        if (cartItem == null)
        {
            cartItem = new CartItem
            {
                UserId = userId,
                FoodItemId = dto.FoodItemId,
                Quantity = dto.Quantity
            };

            _context.CartItems.Add(cartItem);
        }
        else
        {
            cartItem.Quantity += dto.Quantity;
        }

        await _context.SaveChangesAsync();
    }
    public async Task<bool> UpdateQuantityAsync(string userId, int cartItemId, int quantity)
    {
        var cartItem = await _context.CartItems
            .FirstOrDefaultAsync(c => c.Id == cartItemId && c.UserId == userId);

        if (cartItem == null)
            return false;

        cartItem.Quantity = quantity;
        cartItem.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return true;
    }
    public async Task<bool> RemoveItemAsync(string userId, int cartItemId)
    {
        var cartItem = await _context.CartItems
            .FirstOrDefaultAsync(c => c.Id == cartItemId && c.UserId == userId);

        if (cartItem == null)
            return false;

        _context.CartItems.Remove(cartItem);

        await _context.SaveChangesAsync();

        return true;
    }
    public async Task ClearCartAsync(string userId)
    {
        var items = await _context.CartItems
            .Where(c => c.UserId == userId)
            .ToListAsync();

        _context.CartItems.RemoveRange(items);

        await _context.SaveChangesAsync();
    }
}