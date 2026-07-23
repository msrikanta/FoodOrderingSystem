using FoodOrderingAPI.Data;
using FoodOrderingAPI.DTOs.Food;
using FoodOrderingAPI.Interfaces;
using FoodOrderingAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace FoodOrderingAPI.Services;

public class FoodService : IFoodService
{
    private readonly ApplicationDbContext _context;

    public FoodService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<FoodDto>> GetAllAsync(int pageNumber, int pageSize)
    {
        return await _context.FoodItems
            .Include(f => f.Category)
            .OrderBy(f => f.Name)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new FoodDto
            {
                Id = f.Id,
                Name = f.Name,
                Description = f.Description,
                Price = f.Price,
                IsAvailable = f.IsAvailable,
                Category = f.Category.Name,
                ImageUrl = f.ImageUrl
            })
            .ToListAsync();
    }

    public async Task<FoodDto?> GetByIdAsync(int id)
    {
        return await _context.FoodItems
            .Include(f => f.Category)
            .Where(f => f.Id == id)
            .Select(f => new FoodDto
            {
                Id = f.Id,
                Name = f.Name,
                Description = f.Description,
                Price = f.Price,
                IsAvailable = f.IsAvailable,
                Category = f.Category.Name,
                ImageUrl = f.ImageUrl
            })
            .FirstOrDefaultAsync();
    }

    public async Task<FoodDto> CreateAsync(CreateFoodDto dto)
    {
        var category = await _context.Categories.FindAsync(dto.CategoryId);

        if (category == null)
            throw new Exception("Category not found.");

        var food = new FoodItem
        {
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            CategoryId = dto.CategoryId,
            IsAvailable = true
        };

        _context.FoodItems.Add(food);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(food.Id)
            ?? throw new Exception("Food item could not be created.");
    }

    public async Task<bool> UpdateAsync(int id, UpdateFoodDto dto)
    {
        var food = await _context.FoodItems.FindAsync(id);

        if (food == null)
            return false;

        food.Name = dto.Name;
        food.Description = dto.Description;
        food.Price = dto.Price;
        food.CategoryId = dto.CategoryId;
        food.IsAvailable = dto.IsAvailable;
        food.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var food = await _context.FoodItems.FindAsync(id);

        if (food == null)
            return false;

        _context.FoodItems.Remove(food);

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<List<FoodDto>> SearchAsync(string keyword)
    {
        return await _context.FoodItems
            .Include(f => f.Category)
            .Where(f => f.Name.Contains(keyword))
            .Select(f => new FoodDto
            {
                Id = f.Id,
                Name = f.Name,
                Description = f.Description,
                Price = f.Price,
                IsAvailable = f.IsAvailable,
                Category = f.Category.Name,
                ImageUrl = f.ImageUrl
            })
            .ToListAsync();
    }

    public async Task<List<FoodDto>> GetByCategoryAsync(int categoryId)
    {
        return await _context.FoodItems
            .Include(f => f.Category)
            .Where(f => f.CategoryId == categoryId)
            .Select(f => new FoodDto
            {
                Id = f.Id,
                Name = f.Name,
                Description = f.Description,
                Price = f.Price,
                IsAvailable = f.IsAvailable,
                Category = f.Category.Name,
                ImageUrl = f.ImageUrl
            })
            .ToListAsync();
    }
}