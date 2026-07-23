import api from "./api";

export const getCategories = async () => {
    const response = await api.get("/Category");
    return response.data;
};

export const createCategory = async (category) => {
    const response = await api.post("/Category", category);
    return response.data;
};

export const updateCategory = async (id, category) => {
    const response = await api.put(`/Category/${id}`, category);
    return response.data;
};

export const deleteCategory = async (id) => {
    const response = await api.delete(`/Category/${id}`);
    return response.data;
};