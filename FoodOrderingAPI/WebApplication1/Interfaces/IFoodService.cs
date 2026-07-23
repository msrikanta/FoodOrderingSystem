using FoodOrderingAPI.DTOs.Food;

namespace FoodOrderingAPI.Interfaces;

public interface IFoodService
{
    Task<List<FoodDto>> GetAllAsync(int pageNumber, int pageSize);

    Task<FoodDto?> GetByIdAsync(int id);

    Task<FoodDto> CreateAsync(CreateFoodDto dto);

    Task<bool> UpdateAsync(int id, UpdateFoodDto dto);

    Task<bool> DeleteAsync(int id);

    Task<List<FoodDto>> SearchAsync(string keyword);

    Task<List<FoodDto>> GetByCategoryAsync(int categoryId);
}