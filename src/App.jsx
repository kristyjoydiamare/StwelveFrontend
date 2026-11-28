import { useEffect, useState, lazy, Suspense } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    Navigate,
    useNavigate,
    useLocation
} from "react-router-dom";

import {
    logoutUser,
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead
} from "./services/api";

import "./App.css";

// Context
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
// Components
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./admin/AdminLayout";

// Lazy-loaded customer pages
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const CustomerProfile = lazy(() => import("./pages/CustomerProfile"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const Shop = lazy(() => import("./pages/Shop"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const PaymentResult = lazy(() => import("./pages/PaymentResult"));
const AIOutfitGenerator = lazy(() => import("./pages/AIOutfitGenerator"));
const AIRecommendations = lazy(() => import("./pages/AIRecommendations"));

// Lazy-loaded admin pages
const AdminDashboard = lazy(() => import("./admin/AdminDashboard"));
const Categories = lazy(() => import("./admin/Categories"));
const Products = lazy(() => import("./admin/Products.jsx"));
const Orders = lazy(() => import("./admin/Orders"));
const Payments = lazy(() => import("./admin/Payments"));
const Coupons = lazy(() => import("./admin/Coupons"));
const InventoryReservations = lazy(() => import("./admin/InventoryReservations"));
const AISalesPrediction = lazy(() => import("./admin/AISalesPrediction"));

// HOMEPAGE SAMPLE PRODUCTS
const products = [
    {
        id: 1,
        name: "Essential Oversized Tee",
        category: "MEN'S TOPS",
        price: 599,
        color: "Black",
        label: "BEST SELLER",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700"
    },
    {
        id: 2,
        name: "Classic Streetwear Shirt",
        category: "MEN'S TOPS",
        price: 699,
        color: "White",
        label: "NEW",
        image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=700"
    },
    {
        id: 3,
        name: "Relaxed Fit Shorts",
        category: "SHORTS",
        price: 499,
        color: "Neutral",
        label: "",
        image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=700"
    },
    {
        id: 4,
        name: "Everyday Street Sneakers",
        category: "FOOTWEAR",
        price: 1299,
        color: "White",
        label: "POPULAR",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"
    }
];

// PAGE LOADING FALLBACK
function PageLoading() {
    return (
        <div className="page-loading">
            <p>LOADING STWELVE...</p>
        </div>
    );
}


// NOTIFICATION BELL
function NotificationBell({ closeMenu }) {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function loadNotifications() {
        try {
            const data = await getNotifications();

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error("Notification loading error:", error);
        }
    }

    useEffect(() => {
        loadNotifications();

        const interval = setInterval(loadNotifications, 30000);

        return () => clearInterval(interval);
    }, []);

    async function handleMarkRead(notificationId) {
        try {
            await markNotificationRead(notificationId);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));
        } catch (error) {
            console.error("Mark notification read error:", error);
        }
    }

    async function handleMarkAllRead() {
        try {
            setLoading(true);

            await markAllNotificationsRead();

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);
        } catch (error) {
            console.error("Mark all notifications read error:", error);
        } finally {
            setLoading(false);
        }
    }

    async function handleNotificationClick(notification) {
        if (!notification.isRead) {
            await handleMarkRead(notification._id);
        }

        setIsOpen(false);
        closeMenu();
        navigate("/my-orders");
    }

    function formatNotificationDate(date) {
        if (!date) return "";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "";

        return parsedDate.toLocaleString("en-PH", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    }

    return (
        <div className="notification-wrapper">
            <button
                type="button"
                className={`notification-trigger ${isOpen ? "active" : ""}`}
                onClick={() => setIsOpen((previous) => !previous)}
                aria-label="Open notifications"
                aria-expanded={isOpen}
            >
                <svg
                    viewBox="0 0 24 24"
                    className="notification-bell-icon"
                    aria-hidden="true"
                >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                    <path d="M10 21h4" />
                </svg>

                <span className="notification-trigger-label">
                    NOTIFICATIONS
                </span>

                {unreadCount > 0 && (
                    <span className="notification-count">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <button
                        type="button"
                        className="notification-backdrop"
                        aria-label="Close notifications"
                        onClick={() => setIsOpen(false)}
                    />

                    <div className="notification-dropdown">
                        <div className="notification-header">
                            <div>
                                <h3>NOTIFICATIONS</h3>
                                <p>
                                    {unreadCount > 0
                                        ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                                        : "You're all caught up"}
                                </p>
                            </div>

                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    className="mark-all-button"
                                    onClick={handleMarkAllRead}
                                    disabled={loading}
                                >
                                    {loading ? "PLEASE WAIT..." : "MARK ALL READ"}
                                </button>
                            )}
                        </div>

                        <div className="notification-list">
                            {notifications.length === 0 ? (
                                <div className="notification-empty">
                                    <div className="notification-empty-icon">
                                        <svg viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                                            <path d="M10 21h4" />
                                        </svg>
                                    </div>

                                    <h4>No notifications yet</h4>
                                    <p>Your order updates will appear here.</p>
                                </div>
                            ) : (
                                notifications.map((notification) => (
                                    <button
                                        type="button"
                                        key={notification._id}
                                        className={`notification-item ${notification.isRead ? "read" : "unread"}`}
                                        onClick={() =>
                                            handleNotificationClick(notification)
                                        }
                                    >
                                        <span className="notification-item-icon">
                                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                                <path d="M3 7h18l-2 13H5L3 7Z" />
                                                <path d="M8 7a4 4 0 0 1 8 0" />
                                            </svg>
                                        </span>

                                        <span className="notification-item-content">
                                            <span className="notification-item-top">
                                                <strong>{notification.title}</strong>

                                                {!notification.isRead && (
                                                    <span className="notification-unread-dot" />
                                                )}
                                            </span>

                                            <span className="notification-message">
                                                {notification.message}
                                            </span>

                                            {notification.orderNumber && (
                                                <span className="notification-order">
                                                    ORDER: {notification.orderNumber}
                                                </span>
                                            )}

                                            <span className="notification-date">
                                                {formatNotificationDate(notification.createdAt)}
                                            </span>
                                        </span>
                                    </button>
                                ))
                            )}
                        </div>

                        <Link
                            to="/my-orders"
                            className="notification-footer"
                            onClick={() => {
                                setIsOpen(false);
                                closeMenu();
                            }}
                        >
                            VIEW MY ORDERS <span>↗</span>
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}


// CUSTOMER NAVIGATION BAR
function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();

    const { user, isAuthenticated, logout } = useAuth();

    const isLoggedIn = isAuthenticated;
    const userRole = String(user?.role || "").trim().toLowerCase();

    const isAdmin = isLoggedIn && userRole === "admin";
    const isCustomer = isLoggedIn && userRole === "customer";

    function closeMenu() {
        setMenuOpen(false);
    }

    async function handleLogout() {
        try {
            await logout();
        } catch (error) {
            console.error("Logout error:", error);
        }

        closeMenu();
        navigate("/", { replace: true });
        window.location.reload();
    }

    function scrollToSection(sectionId) {
        closeMenu();

        if (window.location.pathname !== "/") {
            navigate("/", { state: { scrollTo: sectionId } });
        } else {
            document.getElementById(sectionId)?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }

    return (
        <>
            <div className="announcement">
                FREE SHIPPING FOR ORDERS OVER ₱2,000
            </div>

            <header className={`stwelve-navbar ${menuOpen ? "menu-open" : ""}`}>
                <Link to="/" className="stwelve-logo" onClick={closeMenu}>
                    STWELVE<span>.</span>
                </Link>

                <nav className={`stwelve-nav-links ${menuOpen ? "open" : ""}`}>
                    <Link to="/" onClick={closeMenu}>HOME</Link>
                    <Link to="/shop" onClick={closeMenu}>SHOP</Link>

                    <a
                        href="/#categories"
                        onClick={(event) => {
                            event.preventDefault();
                            scrollToSection("categories");
                        }}
                    >
                        CATEGORIES
                    </a>

                    <a
                        href="/#about"
                        onClick={(event) => {
                            event.preventDefault();
                            scrollToSection("about");
                        }}
                    >
                        ABOUT
                    </a>

                    {isAdmin && (
                        <Link to="/admin" onClick={closeMenu}>
                            DASHBOARD
                        </Link>
                    )}

                    {isCustomer && (
                        <div className="mobile-customer-links">
                            <div className="mobile-menu-divider">
                                MY ACCOUNT
                            </div>

                            <Link to="/account" onClick={closeMenu}>ACCOUNT</Link>
                            <Link to="/my-orders" onClick={closeMenu}>MY ORDERS</Link>
                            <Link to="/ai-outfit-generator" onClick={closeMenu}>
                                AI OUTFIT GENERATOR
                            </Link>
                            <Link to="/ai-recommendations" onClick={closeMenu}>
                                AI FOR YOU
                            </Link>

                            <button
                                type="button"
                                className="mobile-menu-logout"
                                onClick={handleLogout}
                            >
                                LOG OUT
                            </button>
                        </div>
                    )}
                </nav>

                <div className="stwelve-nav-actions">
                    {isCustomer && (
                        <NotificationBell closeMenu={closeMenu} />
                    )}

                    {!isLoggedIn && (
                        <Link to="/login" onClick={closeMenu}>
                            ACCOUNT
                        </Link>
                    )}

                    {isCustomer && (
                        <Link
                            to="/cart"
                            className="stwelve-cart-link"
                            onClick={closeMenu}
                        >
                            BAG
                        </Link>
                    )}

                    {isCustomer && (
                        <button
                            type="button"
                            className={`customer-menu-toggle ${menuOpen ? "active" : ""}`}
                            onClick={() => setMenuOpen(previous => !previous)}
                            aria-label="Toggle customer menu"
                            aria-expanded={menuOpen}
                        >
                            {menuOpen ? (
                                <span className="customer-menu-close">✕</span>
                            ) : (
                                <>
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </>
                            )}
                        </button>
                    )}

                    {isAdmin && (
                        <button
                            type="button"
                            className="navbar-logout"
                            onClick={handleLogout}
                        >
                            LOGOUT
                        </button>
                    )}
                </div>

                {isCustomer && menuOpen && (
                    <>
                        <button
                            type="button"
                            className="customer-menu-backdrop"
                            aria-label="Close menu"
                            onClick={closeMenu}
                        />

                        <div className="customer-menu-panel">
                            <div className="customer-menu-heading">
                                <div>
                                    <span>STWELVE COLLECTION</span>
                                    <h3>MY MENU</h3>
                                </div>
                                <span className="customer-menu-tag">CUSTOMER</span>
                            </div>

                            <Link to="/account" className="customer-menu-link" onClick={closeMenu}>
                                <span className="customer-menu-icon">♙</span>
                                <span>ACCOUNT</span>
                                <span className="customer-menu-arrow">↗</span>
                            </Link>

                            <Link to="/my-orders" className="customer-menu-link" onClick={closeMenu}>
                                <span className="customer-menu-icon">▣</span>
                                <span>MY ORDERS</span>
                                <span className="customer-menu-arrow">↗</span>
                            </Link>

                            <Link to="/ai-outfit-generator" className="customer-menu-link" onClick={closeMenu}>
                                <span className="customer-menu-icon">✧</span>
                                <span>AI OUTFIT GENERATOR</span>
                                <span className="customer-menu-arrow">↗</span>
                            </Link>

                            <Link to="/ai-recommendations" className="customer-menu-link" onClick={closeMenu}>
                                <span className="customer-menu-icon">✦</span>
                                <span>AI FOR YOU</span>
                                <span className="customer-menu-arrow">↗</span>
                            </Link>

                            <div className="customer-menu-divider"></div>

                            <button
                                type="button"
                                className="customer-menu-logout"
                                onClick={handleLogout}
                            >
                                <span>↪</span>
                                LOG OUT
                            </button>
                        </div>
                    </>
                )}

                {!isCustomer && (
                    <button
                        type="button"
                        className="stwelve-menu-toggle"
                        onClick={() => setMenuOpen(previous => !previous)}
                        aria-label="Toggle navigation"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? "✕" : "☰"}
                    </button>
                )}
            </header>
        </>
    );
}

// HOMEPAGE
function Home() {
    const location = useLocation();

    useEffect(() => {
        const sectionId =
            location.state?.scrollTo ||
            location.hash.replace("#", "");

        if (!sectionId) return;

        const timer = setTimeout(() => {
            document.getElementById(sectionId)?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }, 150);

        return () => clearTimeout(timer);
    }, [location.pathname, location.hash, location.state]);

    return (
        <div className="store">
            <main>
                <section className="hero" id="home">
                    <div className="hero-content">
                        <p className="eyebrow">STREETWEAR • EVERYDAY STYLE</p>
                        <h1>WEAR YOUR<br />OWN STORY.</h1>
                        <p className="hero-description">
                            More than clothing. A statement of confidence,
                            individuality, and everyday street culture.
                        </p>
                        <Link to="/shop" className="shop-button">
                            EXPLORE COLLECTION <span>↗</span>
                        </Link>
                    </div>

                    <div className="hero-note">
                        <span>01 / 03</span>
                        <span>THE NEW STREET ESSENTIALS</span>
                    </div>
                </section>

                <section className="categories section" id="categories">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">FIND YOUR STYLE</p>
                            <h2>SHOP BY CATEGORY</h2>
                        </div>
                        <p>Everyday pieces. Timeless streetwear.</p>
                    </div>

                    <div className="category-grid">
                        <Link to="/shop" className="category-card tops">
                            <span>01</span>
                            <h3>MEN'S TOPS</h3>
                            <p>EXPLORE ↗</p>
                        </Link>

                        <Link to="/shop" className="category-card shorts">
                            <span>02</span>
                            <h3>SHORTS</h3>
                            <p>EXPLORE ↗</p>
                        </Link>

                        <Link to="/shop" className="category-card footwear">
                            <span>03</span>
                            <h3>FOOTWEAR</h3>
                            <p>EXPLORE ↗</p>
                        </Link>
                    </div>
                </section>

                <section className="products section" id="products">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">CURATED FOR YOU</p>
                            <h2>FEATURED PRODUCTS</h2>
                        </div>
                        <Link to="/shop" className="view-all">
                            VIEW ALL PRODUCTS ↗
                        </Link>
                    </div>

                    <div className="product-grid">
                        {products.map((product) => (
                            <article className="product-card" key={product.id}>
                                <div className="product-image">
                                    <img src={product.image} alt={product.name} />

                                    {product.label && (
                                        <span className="product-label">{product.label}</span>
                                    )}

                                    <Link to="/shop" className="quick-add">
                                        VIEW PRODUCT ↗
                                    </Link>
                                </div>

                                <div className="product-info">
                                    <div>
                                        <p className="product-category">{product.category}</p>
                                        <h3>{product.name}</h3>
                                        <p className="product-color">{product.color}</p>
                                    </div>
                                    <strong>₱{product.price.toLocaleString("en-PH")}</strong>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="statement" id="about">
                    <p className="eyebrow">THE STWELVE IDENTITY</p>
                    <h2>
                        NOT JUST WHAT YOU WEAR.<br />
                        IT'S HOW YOU SHOW UP.
                    </h2>
                    <p>Built for those who make their own rules.</p>
                </section>
            </main>

            <footer className="footer">
                <Link to="/" className="logo">
                    STWELVE<span>.</span>
                </Link>
                <p>YOUR STYLE. YOUR STATEMENT.</p>
                <p>© 2026 STWELVE COLLECTION. ALL RIGHTS RESERVED.</p>
            </footer>
        </div>
    );
}

// APP ROUTES
function AppRoutes() {
    const location = useLocation();
    const isAdminRoute = location.pathname.startsWith("/admin");

    // GLOBAL OFFLINE STATUS
    const [isOffline, setIsOffline] = useState(!navigator.onLine);

    // PWA INSTALLATION
    const [deferredPrompt, setDeferredPrompt] = useState(null);

    const [isInstalled, setIsInstalled] = useState(
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true
    );

    useEffect(() => {
        function handleBeforeInstallPrompt(event) {
            event.preventDefault();
            setDeferredPrompt(event);
        }

        function handleAppInstalled() {
            setIsInstalled(true);
            setDeferredPrompt(null);
        }

        window.addEventListener(
            "beforeinstallprompt",
            handleBeforeInstallPrompt
        );

        window.addEventListener(
            "appinstalled",
            handleAppInstalled
        );

        return () => {
            window.removeEventListener(
                "beforeinstallprompt",
                handleBeforeInstallPrompt
            );

            window.removeEventListener(
                "appinstalled",
                handleAppInstalled
            );
        };
    }, []);

    async function handleInstallApp() {
        if (!deferredPrompt) return;

        await deferredPrompt.prompt();

        const choice = await deferredPrompt.userChoice;

        if (choice.outcome === "accepted") {
            console.log("STWELVE installation accepted.");
        }

        setDeferredPrompt(null);
    }

    // OFFLINE EVENT LISTENERS
    useEffect(() => {
        function handleOnline() {
            setIsOffline(false);
        }

        function handleOffline() {
            setIsOffline(true);
        }

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    return (
        <>
            {/* GLOBAL OFFLINE INDICATOR */}
            {isOffline && (
                <div
                    className="global-offline-banner"
                    role="status"
                    aria-live="polite"
                    style={{
                        backgroundColor: "#b91c1c",
                        color: "#ffffff",
                        textAlign: "center",
                        padding: "10px 15px",
                        fontSize: "12px",
                        fontWeight: "700",
                        letterSpacing: "1px",
                        position: "relative",
                        zIndex: 9999
                    }}
                >
                    YOU ARE OFFLINE — SOME FEATURES MAY NOT BE AVAILABLE.
                </div>
            )}

            {!isAdminRoute && <Navbar />}

            {/* FLOATING PWA INSTALL BUTTON */}
            {!isAdminRoute && !isInstalled && deferredPrompt && (
                <button
                    type="button"
                    onClick={handleInstallApp}
                    aria-label="Install STWELVE COLLECTION"
                    style={{
                        position: "fixed",
                        right: "20px",
                        bottom: "24px",
                        zIndex: 9998,
                        background: "linear-gradient(135deg, #9333ea, #d946ef)",
                        color: "#ffffff",
                        border: "none",
                        padding: "12px 18px",
                        borderRadius: "30px",
                        fontSize: "11px",
                        fontWeight: "800",
                        letterSpacing: "1px",
                        cursor: "pointer",
                        boxShadow: "0 5px 20px rgba(0,0,0,0.3)"
                    }}
                >
                    ↓ INSTALL APP
                </button>
            )}

            <Suspense fallback={<PageLoading />}>
                <Routes>
                    {/* PUBLIC PAGES */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/cart" element={<Cart />} />

                    {/* CUSTOMER-ONLY PAGES */}
                    <Route element={<ProtectedRoute allowedRoles={["Customer"]} />}>
                        <Route path="/account" element={<CustomerProfile />} />
                        <Route path="/my-orders" element={<MyOrders />} />
                        <Route path="/checkout" element={<Checkout />} />
                        <Route path="/order-success" element={<OrderSuccess />} />
                        <Route path="/payment-result" element={<PaymentResult />} />

                        <Route
                            path="/ai-outfit-generator"
                            element={<AIOutfitGenerator />}
                        />

                        <Route
                            path="/ai-recommendations"
                            element={<AIRecommendations />}
                        />
                    </Route>

                    {/* ADMIN-ONLY PAGES */}
                    <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<AdminDashboard />} />
                            <Route path="profile" element={<AdminDashboard />} />
                            <Route path="categories" element={<Categories />} />
                            <Route path="products" element={<Products />} />
                            <Route
                                path="inventory"
                                element={<Navigate to="/admin/products" replace />}
                            />
                            <Route path="orders" element={<Orders />} />
                            <Route path="payments" element={<Payments />} />
                            <Route path="coupons" element={<Coupons />} />
                            <Route path="reservations" element={<InventoryReservations />} />
                            <Route path="ai-sales-prediction" element={<AISalesPrediction />} />
                        </Route>
                    </Route>

                    {/* PAGE NOT FOUND */}
                    <Route
                        path="*"
                        element={
                            <div style={{ padding: "80px 20px", textAlign: "center" }}>
                                <h1>404 - Page Not Found</h1>
                                <p>The page you're looking for doesn't exist.</p>
                                <Link to="/">Return to Home</Link>
                            </div>
                        }
                    />
                </Routes>
            </Suspense>
        </>
    );
}

// MAIN APP
export default function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </CartProvider>
        </AuthProvider>
    );
}
