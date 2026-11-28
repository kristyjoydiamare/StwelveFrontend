
import { createContext, useContext, useState } from "react";
import { loginUser, logoutUser } from "../services/api";

const AuthContext = createContext(null);

function getSavedUser() {
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getSavedUser);

    const isAuthenticated =
        !!localStorage.getItem("token") && !!user;

    async function login(credentials) {
        const data = await loginUser(credentials);

        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);

        return data;
    }

    async function logout() {
        try {
            await logoutUser();
        } finally {
            localStorage.removeItem("user");
            setUser(null);
        }
    }

    function refreshUser() {
        setUser(getSavedUser());
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                login,
                logout,
                refreshUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
