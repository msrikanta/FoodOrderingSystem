import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {

    const navigate = useNavigate();

    const { logoutUser } = useAuth();

    const token = localStorage.getItem("token");

    const role = localStorage.getItem("role");

    const logout = () => {

        logoutUser();

        navigate("/login");

    };

    return (

        <nav className="navbar navbar-expand-lg navbar-dark bg-dark">

            <div className="container">

                <Link className="navbar-brand" to="/">
                    🍔 Food Ordering
                </Link>

                <div className="navbar-nav ms-auto">

                    <Link className="nav-link" to="/">
                        Home
                    </Link>

                    {token && (

                        <>
                            <Link className="nav-link" to="/cart">
                                Cart
                            </Link>

                            <Link className="nav-link" to="/orders">
                                Orders
                            </Link>

                            {role === "Admin" && (

                                <Link
                                    className="nav-link"
                                    to="/admin">

                                    Dashboard

                                </Link>

                            )}

                            <button
                                className="btn btn-danger ms-3"
                                onClick={logout}>

                                Logout

                            </button>

                        </>

                    )}

                    {!token && (

                        <>

                            <Link
                                className="nav-link"
                                to="/login">

                                Login

                            </Link>

                            <Link
                                className="nav-link"
                                to="/register">

                                Register

                            </Link>

                            <Link
                                className="nav-link"
                                to="/admin/orders"
                            >
                                Manage Orders
                            </Link>

                            <li className="nav-item">
                                <Link className="nav-link" to="/admin">
                                    Admin
                                </Link>
                            </li>



                        </>

                    )}

                </div>

            </div>

        </nav>

    );

}

export default Navbar;