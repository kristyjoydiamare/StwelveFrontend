
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    getMyOrders,
    getImageUrl,
    deleteMyOrder
} from "../services/api";
import "./MyOrders.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [deletingId, setDeletingId] = useState("");

    const trackingSteps = [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered"
    ];

    // LOAD CUSTOMER ORDERS
    const loadOrders = async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");
            setMessage("");

            const data = await getMyOrders();
            setOrders(data.orders || []);

        } catch (err) {
            setError(err.message || "Unable to load your orders.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    // DELETE CANCELLED ORDER
    const handleDeleteOrder = async (order) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete order ${
                order.orderNumber || ""
            }? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingId(order._id);
            setMessage("");
            setError("");

            await deleteMyOrder(order._id);

            setOrders((previousOrders) =>
                previousOrders.filter(
                    (item) => item._id !== order._id
                )
            );

            setMessage("Cancelled order deleted successfully.");

        } catch (err) {
            setError(
                err.message || "Unable to delete this order."
            );
        } finally {
            setDeletingId("");
        }
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-PH", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    };

    // FORMAT PRICE
    const formatPrice = (price) => {
        return `₱${Number(price || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    // STATUS CLASS
    const getStatusClass = (status) => {
        return status?.toLowerCase().replace(/\s+/g, "-") || "pending";
    };

    // TRACKING INDEX
    const getTrackingIndex = (status) => {
        return trackingSteps.indexOf(status);
    };

    // ORDER TRACKING
    const renderTracking = (status) => {
        if (String(status || "").toLowerCase() === "cancelled") {
            return (
                <div className="my-order-tracking cancelled-tracking">
                    <div className="tracking-cancel-icon">!</div>

                    <div className="tracking-cancel-content">
                        <h3>ORDER CANCELLED</h3>

                        <p>
                            This order has been cancelled and is no longer
                            being processed.
                        </p>
                    </div>
                </div>
            );
        }

        const currentIndex = getTrackingIndex(status);

        return (
            <div className="my-order-tracking">

                <div className="tracking-title-row">
                    <div>
                        <p className="tracking-eyebrow">
                            ORDER PROGRESS
                        </p>

                        <h3 className="tracking-heading">
                            TRACK YOUR ORDER
                        </h3>
                    </div>

                    <span className={`tracking-status-label ${getStatusClass(status)}`}>
                        {status || "Pending"}
                    </span>
                </div>

                <div className="tracking-steps">

                    {trackingSteps.map((step, index) => {
                        const completed =
                            currentIndex >= 0 && index < currentIndex;

                        const current = index === currentIndex;

                        const upcoming =
                            currentIndex < 0 || index > currentIndex;

                        return (
                            <div
                                className={`tracking-step ${
                                    completed ? "completed" : ""
                                } ${current ? "current" : ""} ${
                                    upcoming ? "upcoming" : ""
                                }`}
                                key={step}
                            >
                                <div className="tracking-indicator">
                                    {completed || current ? "✓" : ""}
                                </div>

                                <span>{step}</span>
                            </div>
                        );
                    })}

                </div>

                <p className="tracking-current-text">
                    {status === "Delivered"
                        ? "Your order has been successfully delivered."
                        : currentIndex >= 0
                            ? `Your order is currently ${status?.toLowerCase()}.`
                            : "Your order status is being updated."}
                </p>

            </div>
        );
    };

    return (
        <div className="my-orders-page">

            <main className="my-orders-container">

                {/* PAGE HEADING */}

                <div className="my-orders-heading">

                    <p className="my-orders-eyebrow">
                        STWELVE COLLECTION / CUSTOMER
                    </p>

                    <h1>MY ORDERS</h1>

                    <p>
                        Track your purchases and view your order history.
                    </p>

                </div>

                {/* LOADING */}

                {loading && (
                    <div className="my-orders-loading">
                        LOADING YOUR ORDERS...
                    </div>
                )}

                {/* ERROR */}

                {!loading && error && (
                    <div className="my-orders-error">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => loadOrders()}
                        >
                            TRY AGAIN
                        </button>
                    </div>
                )}

                {/* SUCCESS MESSAGE */}

                {!loading && message && (
                    <div className="my-orders-success">
                        {message}
                    </div>
                )}

                {/* TOOLBAR */}

                {!loading && !error && (
                    <div className="my-orders-toolbar">

                        <span>
                            {orders.length} ORDER
                            {orders.length === 1 ? "" : "S"} FOUND
                        </span>

                        <button
                            type="button"
                            onClick={() => loadOrders(true)}
                            disabled={refreshing}
                            className="my-orders-refresh"
                        >
                            ↻ {refreshing
                                ? "REFRESHING..."
                                : "REFRESH ORDERS"}
                        </button>

                    </div>
                )}

                {/* EMPTY ORDERS */}

                {!loading && !error && orders.length === 0 && (
                    <div className="my-orders-empty">

                        <h2>NO ORDERS YET</h2>

                        <p>
                            You haven't placed any orders. Explore our
                            collection and find your next favorite piece.
                        </p>

                        <Link to="/shop" className="my-orders-shop">
                            SHOP NOW
                        </Link>

                    </div>
                )}

                {/* ORDER LIST */}

                {!loading && !error && orders.length > 0 && (
                    <div className="my-orders-list">

                        {orders.map((order) => {

                            const isCancelled =
                                String(order.orderStatus || "")
                                    .trim()
                                    .toLowerCase() === "cancelled";

                            return (
                                <section
                                    className="my-order-card"
                                    key={order._id}
                                >

                                    {/* ORDER HEADER */}

                                    <div className="my-order-header">

                                        <div>
                                            <span>ORDER NUMBER</span>

                                            <h2>
                                                {order.orderNumber || "Order"}
                                            </h2>

                                            <p>
                                                Placed on {formatDate(order.createdAt)}
                                            </p>
                                        </div>

                                        <span className={`my-order-status ${getStatusClass(order.orderStatus)}`}>
                                            {order.orderStatus || "Pending"}
                                        </span>

                                    </div>

                                    {/* ORDER ITEMS */}

                                    <div className="my-order-items">

                                        {order.items?.map((item, index) => (
                                            <div
                                                className="my-order-item"
                                                key={item._id || index}
                                            >

                                                <div className="my-order-image">

                                                    {item.product?.images?.[0] ? (
                                                        <img
                                                            src={getImageUrl(item.product.images[0])}
                                                            alt={item.productName || "Product"}
                                                        />
                                                    ) : (
                                                        <div className="my-order-no-image">
                                                            STWELVE
                                                        </div>
                                                    )}

                                                </div>

                                                <div className="my-order-product">

                                                    <h3>
                                                        {item.productName || "Product"}
                                                    </h3>

                                                    <p>
                                                        Size: {item.size || "N/A"}
                                                    </p>

                                                    <p>
                                                        Color: {item.color || "N/A"}
                                                    </p>

                                                    <p>
                                                        Quantity: {item.quantity || 0}
                                                    </p>

                                                </div>

                                                <div className="my-order-price">
                                                    {formatPrice(item.subtotal)}
                                                </div>

                                            </div>
                                        ))}

                                    </div>

                                    {/* ORDER TRACKING */}

                                    {renderTracking(order.orderStatus)}

                                    {/* ORDER DETAILS */}

                                    <div className="my-order-details">

                                        <div>
                                            <span>PAYMENT METHOD</span>

                                            <p>
                                                {order.paymentMethod || "N/A"}
                                            </p>
                                        </div>

                                        <div>
                                            <span>PAYMENT STATUS</span>

                                            <p className={`my-payment-status ${getStatusClass(order.paymentStatus)}`}>
                                                {order.paymentStatus || "Pending"}
                                            </p>
                                        </div>

                                        <div>
                                            <span>ORDER TOTAL</span>

                                            <h3>
                                                {formatPrice(order.totalAmount)}
                                            </h3>
                                        </div>

                                    </div>

                                    {/* DELETE BUTTON - CANCELLED ORDERS ONLY */}

                                    {isCancelled && (
                                        <div className="my-order-actions">

                                            <button
                                                type="button"
                                                className="my-order-delete"
                                                onClick={() => handleDeleteOrder(order)}
                                                disabled={deletingId === order._id}
                                            >
                                                {deletingId === order._id
                                                    ? "DELETING..."
                                                    : "DELETE ORDER"}
                                            </button>

                                        </div>
                                    )}

                                </section>
                            );
                        })}

                    </div>
                )}

                {/* CONTINUE SHOPPING */}

                <Link to="/shop" className="my-orders-back">
                    ← CONTINUE SHOPPING
                </Link>

            </main>

            {/* FOOTER */}

            <footer className="my-orders-footer">
                © 2026 STWELVE COLLECTION. ALL RIGHTS RESERVED.
            </footer>

        </div>
    );
}

export default MyOrders;
