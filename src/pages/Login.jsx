
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = await login(form);

            if (data.user.role === "Admin") {
                navigate("/admin", { replace: true });
            } else {
                navigate(location.state?.from?.pathname || "/", {
                    replace: true
                });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit}>
                <Link to="/" className="auth-logo">STWELVE.</Link>

                <p className="auth-eyebrow">WELCOME BACK</p>
                <h1>Sign In</h1>

                <p className="auth-subtitle">
                    Sign in to continue your STWELVE experience.
                </p>

                {error && <div className="auth-error">{error}</div>}

                <label htmlFor="login-email">Email Address</label>
                <input
                    id="login-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="login-password">Password</label>
                <input
                    id="login-password"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "SIGNING IN..." : "SIGN IN"}
                </button>

                <p className="auth-switch">
                    Don't have an account? <Link to="/register">Create one</Link>
                </p>

                <Link to="/" className="back-home">
                    ← Back to homepage
                </Link>
            </form>
        </div>
    );
}
