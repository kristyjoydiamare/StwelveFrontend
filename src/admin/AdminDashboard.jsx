import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "./AdminDashboard.css";

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1";

function AdminDashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    // Profile is controlled by the current route
    const showProfile = location.pathname === "/admin/profile";

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "{}");
        } catch {
            return {};
        }
    });

    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalSales: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [profileLoading, setProfileLoading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [profileForm, setProfileForm] = useState({
        name: "",
        username: "",
        email: ""
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    const token = localStorage.getItem("token");

    const adminName = user.name || user.username || "Administrator";
    const adminInitial = adminName.charAt(0).toUpperCase();

    // =====================================
    // LOAD DASHBOARD STATISTICS
    // =====================================

    useEffect(() => {
        async function loadStats() {
            try {
                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await fetch(`${API_URL}/dashboard/stats`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load statistics.");
                }

                setStats(data.stats);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadStats();
    }, [navigate, token]);

    // =====================================
    // LOAD ADMIN PROFILE
    // =====================================

    useEffect(() => {
        if (!showProfile) return;

        async function loadProfile() {
            setProfileLoading(true);
            setProfileError("");
            setProfileMessage("");

            try {
                const response = await fetch(`${API_URL}/auth/profile`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load profile.");
                }

                setUser(data.user);
                localStorage.setItem("user", JSON.stringify(data.user));

                setProfileForm({
                    name: data.user.name || "",
                    username: data.user.username || "",
                    email: data.user.email || ""
                });
            } catch (err) {
                setProfileError(err.message);
            } finally {
                setProfileLoading(false);
            }
        }

        loadProfile();
    }, [showProfile, token]);

    // =====================================
    // PROFILE INPUTS
    // =====================================

    function handleProfileChange(e) {
        setProfileForm({
            ...profileForm,
            [e.target.name]: e.target.value
        });
    }

    // =====================================
    // SAVE PROFILE
    // =====================================

    async function handleSaveProfile(e) {
        e.preventDefault();

        setProfileMessage("");
        setProfileError("");

        try {
            const response = await fetch(`${API_URL}/auth/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(profileForm)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to update profile.");
            }

            setUser(data.user);
            localStorage.setItem("user", JSON.stringify(data.user));

            setProfileForm({
                name: data.user.name || "",
                username: data.user.username || "",
                email: data.user.email || ""
            });

            setEditing(false);
            setProfileMessage("Your profile has been updated successfully!");
        } catch (err) {
            setProfileError(err.message);
        }
    }

    // =====================================
    // PASSWORD INPUTS
    // =====================================

    function handlePasswordChange(e) {
        setPasswordForm({
            ...passwordForm,
            [e.target.name]: e.target.value
        });
    }

    // =====================================
    // CHANGE PASSWORD
    // =====================================

    async function handleChangePassword(e) {
        e.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("New password and confirmation do not match.");
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            setPasswordError("Password must be at least 6 characters.");
            return;
        }

        try {
            setChangingPassword(true);

            const response = await fetch(`${API_URL}/auth/change-password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to change password.");
            }

            setPasswordMessage(data.message);

            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

            alert("Password changed successfully. Please log in again.");

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            navigate("/login");
        } catch (err) {
            setPasswordError(err.message);
        } finally {
            setChangingPassword(false);
        }
    }

    // =====================================
    // MAIN CONTENT
    // =====================================

    return (
        <div className="admin-dashboard-content">

            {/* HEADER */}

            <header className="admin-header">

                <div>
                    <h2>{showProfile ? "Admin Profile" : "Dashboard"}</h2>

                    <p>
                        {showProfile
                            ? "Manage your administrator account."
                            : "Welcome to your store management panel."}
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-profile"
                    onClick={() => navigate("/admin/profile")}
                >
                    <span className="admin-avatar">{adminInitial}</span>

                    <span className="admin-profile-name">
                        {adminName}
                        <small>Administrator</small>
                    </span>

                    <span className="profile-arrow">⌄</span>
                </button>

            </header>

            {showProfile ? (

                // =====================================
                // ADMIN PROFILE
                // =====================================

                <section className="admin-profile-page">

                    <div className="profile-banner">
                        <span className="profile-overline">ACCOUNT SETTINGS</span>
                        <h1>Admin Profile</h1>
                        <p>
                            Manage your STWELVE COLLECTION administrator account.
                        </p>
                    </div>

                    {profileLoading ? (
                        <div className="profile-card">
                            Loading your profile...
                        </div>
                    ) : (
                        <div className="profile-card">

                            <div className="profile-card-heading">
                                <h2>Personal Information</h2>
                                <span className="profile-status">ADMIN ACCOUNT</span>
                            </div>

                            <div className="profile-user">
                                <div className="profile-large-avatar">
                                    {(user.name || "A").charAt(0).toUpperCase()}
                                </div>

                                <div>
                                    <h2>{user.name || "Administrator"}</h2>
                                    <p>{user.role || "Admin"}</p>
                                </div>
                            </div>

                            {profileMessage && (
                                <div className="profile-success">
                                    {profileMessage}
                                </div>
                            )}

                            {profileError && (
                                <div className="profile-error">
                                    {profileError}
                                </div>
                            )}

                            {!editing ? (
                                <>
                                    <div className="profile-details">

                                        <div className="profile-detail-item">
                                            <span>FULL NAME</span>
                                            <strong>
                                                {user.name || "Not available"}
                                            </strong>
                                        </div>

                                        <div className="profile-detail-item">
                                            <span>USERNAME</span>
                                            <strong>
                                                {user.username || "Not set"}
                                            </strong>
                                        </div>

                                        <div className="profile-detail-item">
                                            <span>EMAIL ADDRESS</span>
                                            <strong>
                                                {user.email || "Not available"}
                                            </strong>
                                        </div>

                                        <div className="profile-detail-item">
                                            <span>ACCOUNT ROLE</span>
                                            <strong>{user.role || "Admin"}</strong>
                                        </div>

                                    </div>

                                    <button
                                        type="button"
                                        className="edit-profile-btn"
                                        onClick={() => {
                                            setProfileMessage("");
                                            setProfileError("");
                                            setEditing(true);
                                        }}
                                    >
                                        Edit Profile
                                    </button>
                                </>
                            ) : (
                                <form
                                    className="profile-edit-form"
                                    onSubmit={handleSaveProfile}
                                >

                                    <h3>Edit Personal Information</h3>

                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={profileForm.name}
                                        onChange={handleProfileChange}
                                        required
                                    />

                                    <label>Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={profileForm.username}
                                        onChange={handleProfileChange}
                                        minLength="3"
                                        maxLength="30"
                                        required
                                    />

                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={profileForm.email}
                                        onChange={handleProfileChange}
                                        required
                                    />

                                    <div className="profile-form-actions">

                                        <button
                                            type="submit"
                                            className="edit-profile-btn"
                                        >
                                            Save Changes
                                        </button>

                                        <button
                                            type="button"
                                            className="cancel-profile-btn"
                                            onClick={() => {
                                                setEditing(false);
                                                setProfileError("");

                                                setProfileForm({
                                                    name: user.name || "",
                                                    username: user.username || "",
                                                    email: user.email || ""
                                                });
                                            }}
                                        >
                                            Cancel
                                        </button>

                                    </div>

                                </form>
                            )}

                            <div className="profile-note">
                                <strong>Account Information</strong>
                                <p>
                                    Your profile changes are saved to your
                                    administrator account in the database.
                                </p>
                            </div>

                            {/* CHANGE PASSWORD */}

                            <form
                                className="password-edit-form"
                                onSubmit={handleChangePassword}
                            >

                                <h3>Change Password</h3>

                                <p>
                                    Enter your current password before choosing
                                    a new one.
                                </p>

                                {passwordMessage && (
                                    <div className="profile-success">
                                        {passwordMessage}
                                    </div>
                                )}

                                {passwordError && (
                                    <div className="profile-error">
                                        {passwordError}
                                    </div>
                                )}

                                <label>Current Password</label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={passwordForm.currentPassword}
                                    onChange={handlePasswordChange}
                                    required
                                />

                                <label>New Password</label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={passwordForm.newPassword}
                                    onChange={handlePasswordChange}
                                    minLength="6"
                                    required
                                />

                                <label>Confirm New Password</label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordForm.confirmPassword}
                                    onChange={handlePasswordChange}
                                    minLength="6"
                                    required
                                />

                                <button
                                    type="submit"
                                    className="edit-profile-btn"
                                    disabled={changingPassword}
                                >
                                    {changingPassword
                                        ? "Updating..."
                                        : "Update Password"}
                                </button>

                            </form>

                            <button
                                type="button"
                                className="back-dashboard-btn"
                                onClick={() => navigate("/admin")}
                            >
                                ← Back to Dashboard
                            </button>

                        </div>
                    )}

                </section>

            ) : (

                // =====================================
                // DASHBOARD
                // =====================================

                <>

                    <section className="admin-welcome">

                        <div>
                            <span className="welcome-label">
                                STWELVE COLLECTION
                            </span>

                            <h1>Welcome back, {adminName}!</h1>

                            <p>
                                Manage your store, monitor activity, and keep
                                everything organized in one place.
                            </p>
                        </div>

                        <div className="welcome-decoration">S12</div>

                    </section>

                    {/* DASHBOARD STATISTICS */}

                    <section className="admin-stats">

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Total Products</span>
                                <span className="stat-icon">◈</span>
                            </div>

                            <h1>
                                {loading ? "..." : stats.totalProducts}
                            </h1>

                            <p>Products in your store</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Total Orders</span>
                                <span className="stat-icon">▤</span>
                            </div>

                            <h1>
                                {loading ? "..." : stats.totalOrders}
                            </h1>

                            <p>Orders received</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Total Sales</span>
                                <span className="stat-icon">₱</span>
                            </div>

                            <h1 className="sales-value">
                                {loading
                                    ? "..."
                                    : `₱${Number(stats.totalSales).toLocaleString("en-PH", {
                                        minimumFractionDigits: 2
                                    })}`}
                            </h1>

                            <p>Total store sales</p>
                        </div>

                    </section>

                    {error && (
                        <p className="admin-error">{error}</p>
                    )}

                    {/* QUICK ACTIONS */}

                    <section className="admin-quick-actions">

                        <div className="section-heading">
                            <div>
                                <h2>Quick Actions</h2>
                                <p>Shortcuts to manage your store.</p>
                            </div>
                        </div>

                        <div className="quick-action-grid">

                            <Link to="/admin/products">
                                <span>◈</span>
                                <strong>Manage Products</strong>
                                <small>
                                    Add, edit, and delete products
                                </small>
                                <b>→</b>
                            </Link>

                            <Link to="/admin/orders">
                                <span>▤</span>
                                <strong>View Orders</strong>
                                <small>
                                    Monitor customer orders
                                </small>
                                <b>→</b>
                            </Link>

                            <Link to="/admin/products">
                                <span>▣</span>
                                <strong>Check Inventory</strong>
                                <small>
                                    Manage available stock
                                </small>
                                <b>→</b>
                            </Link>

                            <Link to="/admin/payments">
                                <span>₱</span>
                                <strong>Manage Payments</strong>
                                <small>
                                    Monitor customer payments
                                </small>
                                <b>→</b>
                            </Link>

                            <Link to="/admin/coupons">
                                <span>％</span>
                                <strong>Manage Coupons</strong>
                                <small>
                                    Create and manage discount coupons
                                </small>
                                <b>→</b>
                            </Link>

                            <Link to="/admin/ai-sales-prediction">
                                <span>✦</span>
                                <strong>AI Sales Prediction</strong>
                                <small>
                                    Analyze sales and predict product demand
                                </small>
                                <b>→</b>
                            </Link>

                        </div>

                    </section>

                </>

            )}

        </div>
    );
}

export default AdminDashboard;
