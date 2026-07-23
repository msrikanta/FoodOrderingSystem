import api from "./api";

// Get all foods
export const getFoods = async (pageNumber = 1, pageSize = 10) => {
    const response = await api.get(`/Food?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    return response.data;
};

// Get food by id
export const getFood = async (id) => {
    const response = await api.get(`/Food/${id}`);
    return response.data;
};

// Get foods by category
export const getFoodsByCategory = async (categoryId) => {
    const response = await api.get(`/Food/category/${categoryId}`);
    return response.data;
};

// Search foods
export const searchFoods = async (keyword) => {
    const response = await api.get(`/Food/search?keyword=${keyword}`);
    return response.data;
};

// Create food
export const createFood = async (food) => {
    const response = await api.post("/Food", food);
    return response.data;
};

// Update food
export const updateFood = async (id, food) => {
    await api.put(`/Food/${id}`, food);
};

// Delete food
export const deleteFood = async (id) => {
    await api.delete(`/Food/${id}`);
};