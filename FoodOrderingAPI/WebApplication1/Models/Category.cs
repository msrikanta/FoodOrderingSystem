namespace FoodOrderingAPI.Models;

public class Category : BaseEntity
{
    public string Name { get; set; } = string.Empty;

    public ICollection<FoodItem> FoodItems { get; set; }
        = new List<FoodItem>();
}