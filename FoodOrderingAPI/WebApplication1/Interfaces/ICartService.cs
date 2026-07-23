using FoodOrderingAPI.DTOs.Cart;

namespace FoodOrderingAPI.Interfaces;

public interface ICartService
{
    Task<CartDto> GetCartAsync(string userId);

    Task AddToCartAsync(string userId, AddToCartDto dto);

    Task<bool> UpdateQuantityAsync(string userId, int cartItemId, int quantity);

    Task<bool> RemoveItemAsync(string userId, int cartItemId);

    Task ClearCartAsync(string userId);
}