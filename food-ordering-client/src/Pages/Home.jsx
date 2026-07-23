import { useEffect, useState } from "react";

import { getCategories } from "../services/categoryService";
import {
    getFoods,
    getFoodsByCategory
} from "../services/foodService";

import { addToCart as addToCartService } from "../services/cartService";

import CategoryCard from "../components/CategoryCard";
import FoodCard from "../components/FoodCard";

function Home() {

    const [categories, setCategories] = useState([]);
    const [foods, setFoods] = useState([]);

    useEffect(() => {

        loadData();

    }, []);

    const loadData = async () => {

        try {

            const categoryData = await getCategories();
            const foodData = await getFoods();

            setCategories(categoryData);
            setFoods(foodData);

        }
        catch (error) {

            console.error(error);

        }

    };

    const selectCategory = async (categoryId) => {

        try {

            const data = await getFoodsByCategory(categoryId);

            setFoods(data);

        }
        catch (error) {

            console.error(error);

        }

    };

    const addFoodToCart = async (foodId) => {

        try {

            console.log("Adding Food ID:", foodId);

            await addToCartService(foodId, 1);

            alert("Food added to cart successfully!");

        }
        catch (error) {

            console.error(error);

            if (error.response) {

                alert(error.response.data.message || "Failed to add food to cart.");

            }
            else {

                alert("Unable to connect to the server.");

            }

        }

    };

    return (

        <div className="container mt-4">

            <h2 className="mb-4">

                Categories

            </h2>

            <div className="mb-4">

                {categories.map(category => (

                    <CategoryCard
                        key={category.id}
                        category={category}
                        onSelect={selectCategory}
                    />

                ))}

            </div>

            <h2 className="mb-4">

                Food Menu

            </h2>

            <div className="row">

                {foods.length === 0 ? (

                    <div className="col-12">

                        <h4>No food available.</h4>

                    </div>

                ) : (

                    foods.map(food => (

                        <div
                            className="col-md-4 mb-4"
                            key={food.id}
                        >

                            <FoodCard
                                food={food}
                                onAddToCart={addFoodToCart}
                            />

                        </div>

                    ))

                )}

            </div>

        </div>

    );

}

export default Home;