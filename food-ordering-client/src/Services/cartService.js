import api from "./api";

export const getCart = async () => {
    const response = await api.get("/Cart");
    return response.data;
};

export const addToCart = async (foodItemId, quantity = 1) => {
    const response = await api.post("/Cart", {
        foodItemId,
        quantity
    });

    return response.data;
};

export const updateCart = async (cartItemId, quantity) => {
    const response = await api.put(`/Cart/${cartItemId}`, {
        quantity
    });

    return response.data;
};

export const removeItem = async (cartItemId) => {
    const response = await api.delete(`/Cart/${cartItemId}`);
    return response.data;
};

export const clearCart = async () => {
    const response = await api.delete("/Cart/clear");
    return response.data;
};