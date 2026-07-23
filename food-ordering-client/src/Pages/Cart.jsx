import { useEffect, useState } from "react";
import {
    getCart,
    updateCart,
    removeItem,
    clearCart
} from "../services/cartService";
import { placeOrder } from "../services/orderService";

function Cart() {

    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCart();
    }, []);

    const loadCart = async () => {

        try {

            const data = await getCart();

            setCart(data);

        } catch (error) {

            console.error(error);
            alert("Failed to load cart.");

        } finally {

            setLoading(false);

        }
    };

    const increaseQuantity = async (item) => {

        try {

            await updateCart(item.cartItemId, item.quantity + 1);

            loadCart();

        } catch (error) {

            console.error(error);

        }

    };

    const decreaseQuantity = async (item) => {

        if (item.quantity <= 1)
            return;

        try {

            await updateCart(item.cartItemId, item.quantity - 1);

            loadCart();

        } catch (error) {

            console.error(error);

        }

    };

    const removeCartItem = async (cartItemId) => {

        if (!window.confirm("Remove this item?"))
            return;

        try {

            await removeItem(cartItemId);

            loadCart();

        } catch (error) {

            console.error(error);

        }

    };

    const clearShoppingCart = async () => {

        if (!window.confirm("Clear the cart?"))
            return;

        try {

            await clearCart();

            loadCart();

        } catch (error) {

            console.error(error);

        }

    };

    const checkout = async () => {

        try {

            await placeOrder();

            alert("Order placed successfully!");

            loadCart();

        } catch (error) {

            console.error(error);

            alert("Unable to place order.");

        }

    };

    if (loading) {

        return (

            <div className="container mt-5">

                <h3>Loading...</h3>

            </div>

        );

    }

    if (!cart || !cart.items || cart.items.length === 0) {

        return (

            <div className="container mt-5">

                <h2>Shopping Cart</h2>

                <div className="alert alert-info">

                    Your cart is empty.

                </div>

            </div>

        );

    }

    return (

        <div className="container mt-4">

            <h2 className="mb-4">Shopping Cart</h2>

            <table className="table table-bordered table-hover">

                <thead className="table-dark">

                    <tr>

                        <th>Food</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Action</th>

                    </tr>

                </thead>

                <tbody>

                    {cart.items.map(item => (

                        <tr key={item.cartItemId}>

                            <td>{item.foodName}</td>

                            <td>₹ {item.price}</td>

                            <td>

                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => decreaseQuantity(item)}
                                >
                                    -
                                </button>

                                <span className="mx-3">

                                    {item.quantity}

                                </span>

                                <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => increaseQuantity(item)}
                                >
                                    +
                                </button>

                            </td>

                            <td>

                                ₹ {item.total}

                            </td>

                            <td>

                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => removeCartItem(item.cartItemId)}
                                >
                                    Remove
                                </button>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

            <div className="d-flex justify-content-between align-items-center mt-4">

                <h3>

                    Grand Total:
                    <span className="text-success ms-2">

                        ₹ {cart.grandTotal}

                    </span>

                </h3>

                <div>

                    <button
                        className="btn btn-warning me-2"
                        onClick={clearShoppingCart}
                    >
                        Clear Cart
                    </button>

                    <button
                        className="btn btn-success"
                        onClick={checkout}
                    >
                        Place Order
                    </button>

                </div>

            </div>

        </div>

    );

}

export default Cart;