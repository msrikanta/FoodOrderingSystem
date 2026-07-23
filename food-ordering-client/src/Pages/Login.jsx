import { useState } from "react";
import { login } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Login() {

    const navigate = useNavigate();

    const { loginUser } = useAuth();

    const [form, setForm] = useState({

        email: "",

        password: ""

    });

    const handleChange = e => {

        setForm({

            ...form,

            [e.target.name]: e.target.value

        });

    };

    const handleSubmit = async e => {

        e.preventDefault();

        try {

            const result = await login(form);

            loginUser(result);

            navigate("/");

        }

        catch {

            alert("Invalid Login");

        }

    };

    return (

        <div className="container mt-5">

            <div className="col-md-4 mx-auto">

                <h2>Login</h2>

                <form onSubmit={handleSubmit}>

                    <input
                        className="form-control mb-3"
                        placeholder="Email"
                        name="email"
                        onChange={handleChange}
                    />

                    <input
                        className="form-control mb-3"
                        placeholder="Password"
                        type="password"
                        name="password"
                        onChange={handleChange}
                    />

                    <button
                        className="btn btn-primary w-100">

                        Login

                    </button>

                </form>

            </div>

        </div>

    );

}

export default Login;