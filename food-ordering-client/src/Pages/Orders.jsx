import { useEffect, useState } from "react";
import { getMyOrders } from "../services/orderService";

function Orders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadOrders();

    }, []);

    const loadOrders = async () => {

        try {

            const data = await getMyOrders();

            setOrders(data);

        } catch (error) {

            console.error(error);
            alert("Failed to load orders.");

        } finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (

            <div className="container mt-5">

                <h3>Loading...</h3>

            </div>

        );

    }

    return (

        <div className="container mt-4">

            <h2>My Orders</h2>

            {orders.length === 0 ? (

                <div className="alert alert-info mt-3">

                    No orders found.

                </div>

            ) : (

                <table className="table table-bordered table-striped mt-3">

                    <thead className="table-dark">

                        <tr>

                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Total</th>

                        </tr>

                    </thead>

                    <tbody>

                        {orders.map(order => (

                            <tr key={order.id}>

                                <td>{order.id}</td>

                                <td>
                                    {new Date(order.orderDate).toLocaleString()}
                                </td>

                                <td>

                                    <span className="badge bg-primary">

                                        {order.status}

                                    </span>

                                </td>

                                <td>

                                    ₹ {order.totalAmount}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            )}

        </div>

    );

}

export default Orders;