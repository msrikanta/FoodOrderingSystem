import { useEffect, useState } from "react";

import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
} from "../../services/categoryService";

function Categories() {

    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        const data = await getCategories();
        setCategories(data);
    };

    const saveCategory = async () => {

        if (name.trim() === "") {
            alert("Category name is required.");
            return;
        }

        if (editingId) {

            await updateCategory(editingId, { name });

        } else {

            await createCategory({ name });

        }

        setName("");
        setEditingId(null);

        loadCategories();
    };

    const editCategory = (category) => {

        setEditingId(category.id);
        setName(category.name);

    };

    const removeCategory = async (id) => {

        if (!window.confirm("Delete this category?"))
            return;

        await deleteCategory(id);

        loadCategories();
    };

    return (

        <div className="container mt-4">

            <h2>Manage Categories</h2>

            <div className="row mb-3">

                <div className="col-md-8">

                    <input
                        className="form-control"
                        placeholder="Category Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                </div>

                <div className="col-md-4">

                    <button
                        className="btn btn-primary w-100"
                        onClick={saveCategory}
                    >
                        {editingId ? "Update" : "Add"}
                    </button>

                </div>

            </div>

            <table className="table table-bordered">

                <thead>

                    <tr>

                        <th>ID</th>
                        <th>Name</th>
                        <th width="200">Actions</th>

                    </tr>

                </thead>

                <tbody>

                    {categories.map(category => (

                        <tr key={category.id}>

                            <td>{category.id}</td>

                            <td>{category.name}</td>

                            <td>

                                <button
                                    className="btn btn-warning btn-sm me-2"
                                    onClick={() => editCategory(category)}
                                >
                                    Edit
                                </button>

                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => removeCategory(category.id)}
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

export default Categories;