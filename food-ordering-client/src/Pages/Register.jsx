import { useState } from "react";
import { register } from "../services/authService";
import { useNavigate } from "react-router-dom";

function Register() {

    const navigate = useNavigate();

    const [form, setForm] = useState({

        fullName: "",

        email: "",

        password: ""

    });

    const handleChange = e => {

        setForm({

            ...form,

            [e.target.name]: e.target.value

        });

    };

   const handleSubmit = async (e) => {
    e.preventDefault();

    try {

        const result = await register(form);

        console.log("Success:", result);

        alert("Registration Successful");

        navigate("/login");

    } catch (error) {

        console.log("Error:", error);

        if (error.response) {
            console.log("Status:", error.response.status);
            console.log("Data:", error.response.data);
            alert(JSON.stringify(error.response.data));
        } else {
            alert(error.message);
        }
    }
};

    return (

        <div className="container mt-5">

            <div className="col-md-4 mx-auto">

                <h2>Register</h2>

                <form onSubmit={handleSubmit}>

                    <input
                        className="form-control mb-3"
                        placeholder="Full Name"
                        name="fullName"
                        onChange={handleChange}
                    />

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
                        className="btn btn-success w-100">

                        Register

                    </button>

                </form>

            </div>

        </div>

    );

}

export default Register;