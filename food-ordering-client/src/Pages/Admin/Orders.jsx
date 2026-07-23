import { useEffect, useState } from "react";
import api from "../../services/api";

function AdminOrders() {

    const [orders, setOrders] = useState([]);

    useEffect(() => {

        loadOrders();

    }, []);

    const loadOrders = async () => {

        try {

            const response = await api.get("/Order");

            setOrders(response.data);

        } catch (error) {

            console.error(error);

            alert("Failed to load orders.");

        }

    };

    const updateStatus = async (id, status) => {

        try {

            await api.put(`/Order/${id}/status`, {

                status

            });

            loadOrders();

        } catch (error) {

            console.error(error);

            alert("Unable to update order.");

        }

    };

    return (

        <div className="container mt-4">

            <h2>Manage Orders</h2>

            <table className="table table-bordered table-hover">

                <thead className="table-dark">

                    <tr>

                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Action</th>

                    </tr>

                </thead>

                <tbody>

                    {orders.map(order => (
                        

                        <tr key={order.id}>

                            <td>{order.id}</td>

                            <td>{order.customerName}</td>

                            <td>

                                {new Date(order.orderDate).toLocaleString()}

                            </td>

                            <td>

                                ₹ {order.totalAmount}

                            </td>

                            <td>

                                {order.status}

                            </td>

                            <td>

                            <select
                                className="form-select"
                                value={order.status}
                                onChange={(e) =>
                                    updateStatus(order.orderId ?? order.id, Number(e.target.value))
                                }
                            >
                                <option value="1">Pending</option>
                                <option value="2">Preparing</option>
                                <option value="3">Ready</option>
                                <option value="4">Completed</option>
                                <option value="5">Cancelled</option>
                            </select>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>

    );

}

export default AdminOrders;