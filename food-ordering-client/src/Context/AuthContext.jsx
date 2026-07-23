import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const loginUser = (response) => {

        localStorage.setItem("token", response.token);

        localStorage.setItem("role", response.role);

        localStorage.setItem("email", response.email);

        setUser(response);
    };

    const logoutUser = () => {

        localStorage.clear();

        setUser(null);
    };

    return (

        <AuthContext.Provider
            value={{
                user,
                loginUser,
                logoutUser
            }}>

            {children}

        </AuthContext.Provider>

    );
}

export const useAuth = () => useContext(AuthContext);