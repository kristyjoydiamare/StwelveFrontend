import { useEffect, useState } from "react";
import {
    NavLink,
    Outlet,
    useNavigate,
    useLocation
} from "react-router-dom";

import { logoutUser } from "../services/api";
import "./AdminDashboard.css";

function AdminLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);

    function closeMenu() {
        setMenuOpen(false);
    }

    // Close sidebar whenever the page changes
    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    async function handleLogout() {
        try {
            await logoutUser();
        } catch (error) {
            console.error("Logout error:", error);
        }

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    }

    return (
        <div className="admin-layout">

            {/* TOP NAVBAR */}

            <header className="admin-topbar">

                <div className="admin-topbar-left">

                    <button
                        type="button"
                        className="admin-menu-toggle"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? "✕" : "☰"}
                    </button>

                    <div className="admin-topbar-brand">
                        <h2>STWELVE</h2>
                        <span>COLLECTION ADMIN</span>
                    </div>

                </div>

                <div className="admin-topbar-right">
                    <span>ADMIN PANEL</span>
                    <div className="admin-topbar-avatar">A</div>
                </div>

            </header>

            {/* SIDEBAR BACKDROP */}

            {menuOpen && (
                <button
                    type="button"
                    className="admin-sidebar-overlay"
                    onClick={closeMenu}
                    aria-label="Close sidebar"
                />
            )}

            {/* SIDEBAR */}

            <aside
                className={`admin-sidebar ${menuOpen ? "sidebar-open" : ""}`}
            >

                <div className="admin-brand">

                    <h2>STWELVE</h2>
                    <p>COLLECTION ADMIN</p>

                </div>

                <div className="sidebar-label">
                    MAIN MENU
                </div>

                <nav>

                    <NavLink to="/admin" end onClick={closeMenu}>
                        <span>▦</span> Dashboard
                    </NavLink>

                    <NavLink to="/admin/products" onClick={closeMenu}>
                        <span>◈</span> Products
                    </NavLink>

                    <NavLink to="/admin/categories" onClick={closeMenu}>
                        <span>▤</span> Categories
                    </NavLink>

                    <NavLink to="/admin/reservations" onClick={closeMenu}>
                        <span>▤</span> Inventory Reservations
                    </NavLink>

                    <NavLink to="/admin/orders" onClick={closeMenu}>
                        <span>▧</span> Orders
                    </NavLink>

                    <NavLink to="/admin/payments" onClick={closeMenu}>
                        <span>₱</span> Payments
                    </NavLink>

                    <NavLink to="/admin/coupons" onClick={closeMenu}>
                        <span>％</span> Coupons
                    </NavLink>

                    <NavLink
                        to="/admin/ai-sales-prediction"
                        onClick={closeMenu}
                    >
                        <span>✦</span> AI Sales Prediction
                    </NavLink>

                </nav>

                <div className="sidebar-label account-label">
                    ACCOUNT
                </div>

                <NavLink
                    to="/admin/profile"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                        `sidebar-profile-link ${isActive ? "active" : ""}`
                    }
                >
                    <span>♙</span> Admin Profile
                </NavLink>

                <button
                    type="button"
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    <span>⇥</span> Logout
                </button>

                <div className="sidebar-footer">
                    <span>STWELVE COLLECTION</span>
                    <small>ADMIN PANEL</small>
                </div>

            </aside>

            {/* MAIN CONTENT */}

            <main className="admin-main">
                <Outlet />
            </main>

        </div>
    );
}

export default AdminLayout;
