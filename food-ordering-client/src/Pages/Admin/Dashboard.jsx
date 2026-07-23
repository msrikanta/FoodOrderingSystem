import { Link } from "react-router-dom";

function Dashboard() {

    return (

        <div className="container mt-5">

            <h2>Admin Dashboard</h2>

            <div className="row mt-4">

                <div className="col-md-3">

                    <Link
                        to="/admin/categories"
                        className="btn btn-primary w-100 p-4"
                    >
                        Categories
                    </Link>

                </div>

                <div className="col-md-3">

                    <Link
                        to="/admin/foods"
                        className="btn btn-success w-100 p-4"
                    >
                        Foods
                    </Link>

                </div>

                <div className="col-md-3">

                    <Link
                        to="/admin/orders"
                        className="btn btn-warning w-100 p-4"
                    >
                        Orders
                    </Link>

                </div>

                <div className="col-md-3">

                    <Link
                        to="/cart"
                        className="btn btn-info w-100 p-4"
                    >
                        Cart
                    </Link>

                </div>

            </div>

        </div>

    );

}

export default Dashboard;