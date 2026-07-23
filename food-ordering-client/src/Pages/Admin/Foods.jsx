import { useEffect, useState } from "react";
import {
    getFoods,
    createFood,
    updateFood,
    deleteFood
} from "../../services/foodService";



import { getCategories } from "../../services/categoryService";

function Foods() {

    const [foods, setFoods] = useState([]);
    const [categories, setCategories] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        name: "",
        description: "",
        price: "",
        categoryId: ""
    });

    useEffect(() => {

        loadFoods();
        loadCategories();

    }, []);

    const loadFoods = async () => {

        try {

            const data = await getFoods();

            // If API returns paginated data
            if (data.items)
                setFoods(data.items);
            else
                setFoods(data);

        }
        catch (error) {

            console.log(error);

        }

    };

    const loadCategories = async () => {

        try {

            const data = await getCategories();

            setCategories(data);

        }
        catch (error) {

            console.log(error);

        }

    };

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            if (editingId === null) {

                await createFood({
                    name: form.name,
                    description: form.description,
                    price: Number(form.price),
                    categoryId: Number(form.categoryId)
                });

                alert("Food Added Successfully");

            } else {

                await updateFood(editingId, {
                    name: form.name,
                    description: form.description,
                    price: Number(form.price),
                    categoryId: Number(form.categoryId),
                    isAvailable: true
                });

                alert("Food Updated Successfully");
            }

            setForm({
                name: "",
                description: "",
                price: "",
                categoryId: ""
            });

            setEditingId(null);

            loadFoods();

        }
        catch (error) {

            console.log(error);

            alert("Operation Failed");

        }

    };

    const editFood = (food) => {

        setEditingId(food.id);

        setForm({
            name: food.name,
            description: food.description,
            price: food.price,
            categoryId: food.categoryId
        });

    };

    const removeFood = async (id) => {

        if (!window.confirm("Delete this food?"))
            return;

        try {

            await deleteFood(id);

            loadFoods();

        }
        catch (error) {

            console.log(error);

            alert("Unable to delete");

        }

    };

    return (

        <div className="container mt-4">

            <h2 className="mb-4">

                Manage Foods

            </h2>

            <div className="card mb-4">

                <button
                    className={`btn ${editingId === null ? "btn-success" : "btn-primary"}`}
                    type="submit"
                >
                    {editingId === null ? "Add Food" : "Update Food"}
                </button>

                <div className="card-body">

                    <form onSubmit={handleSubmit}>

                        <div className="row">

                            <div className="col-md-6 mb-3">

                                <label>Name</label>

                                <input
                                    className="form-control"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="col-md-6 mb-3">

                                <label>Category</label>

                                <select
                                    className="form-select"
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">

                                        Select Category

                                    </option>

                                    {categories.map(category => (

                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >

                                            {category.name}

                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>

                        <div className="mb-3">

                            <label>Description</label>

                            <textarea
                                className="form-control"
                                rows="3"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <div className="mb-3">

                            <label>Price</label>

                            <input
                                type="number"
                                className="form-control"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                required
                            />

                        </div>

                        <button
                            className="btn btn-success"
                            type="submit"
                        >

                            Add Food

                        </button>

                    </form>

                </div>

            </div>

            <table className="table table-bordered table-striped">

                <thead>

                    <tr>

                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Actions</th>
                        

                    </tr>

                </thead>

                <tbody>

                    {foods.map(food => (

                    <tr key={food.id}>

                        <td>{food.id}</td>

                        <td>{food.name}</td>

                        <td>{food.description}</td>

                        <td>₹ {food.price}</td>

                        <td>

                            <button
                                className="btn btn-warning btn-sm me-2"
                                onClick={() => editFood(food)}
                            >
                                Edit
                            </button>

                            <button
                                className="btn btn-danger btn-sm"
                                onClick={() => removeFood(food.id)}
                            >
                                Delete
                            </button>

                        </td>

                    </tr>

                    ))}

                </tbody>
            </table>

        </div>

    );

}

export default Foods;