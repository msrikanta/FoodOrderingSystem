import api from "./api";

export const placeOrder = async () => {

    const response = await api.post("/Order");

    return response.data;
};

export const getMyOrders = async () => {

    const response = await api.get("/Order/my-orders");

    return response.data;
};

export const getAllOrders = async () => {

    const response = await api.get("/Order");

    return response.data;
};

export const updateOrderStatus = async (id, status) => {

    const response = await api.put(`/Order/${id}/status`, {

        status

    });

    return response.data;
};