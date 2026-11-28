
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Orders.css";
import { API_URL } from "../services/api";

const formatPrice = (amount) =>
    `₱${Number(amount || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updating, setUpdating] = useState(false);

    const token = localStorage.getItem("token");

    // ==========================================
    // LOAD ALL ORDERS
    // ==========================================

    const loadOrders = useCallback(async () => {
        if (!token) {
            setError("Your session has expired. Please log in again.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/orders`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    `Unable to load orders. (${response.status})`
                );
            }

            if (!Array.isArray(data.orders)) {
                throw new Error(
                    "Invalid response received from the server."
                );
            }

            setOrders(data.orders);

            // Update selected order without creating a fetch loop
            setSelectedOrder((currentOrder) => {
                if (!currentOrder) return null;

                return data.orders.find(
                    (order) => order._id === currentOrder._id
                ) || null;
            });

        } catch (err) {
            console.error("LOAD ORDERS ERROR:", err);
            setError(
                err.message || "Unable to connect to the server."
            );
        } finally {
            setLoading(false);
        }
    }, [token]);

    // ==========================================
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {
        if (!token) {
            window.location.href = "/login";
            return;
        }

        loadOrders();
    }, [token, loadOrders]);

    // ==========================================
    // UPDATE ORDER STATUS
    // ==========================================

    const updateStatus = async (id, orderStatus) => {
        try {
            setUpdating(true);

            const response = await fetch(
                `${API_URL}/orders/${id}/status`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ orderStatus })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update order."
                );
            }

            await loadOrders();

            alert("Order status updated successfully!");

        } catch (err) {
            console.error("UPDATE ORDER ERROR:", err);
            alert(err.message);
        } finally {
            setUpdating(false);
        }
    };

    // ==========================================
    // DELETE ORDER
    // ==========================================

    const deleteOrder = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this order? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_URL}/orders/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to delete order."
                );
            }

            setSelectedOrder(null);

            await loadOrders();

            alert("Order deleted successfully!");

        } catch (err) {
            console.error("DELETE ORDER ERROR:", err);
            alert(err.message);
        }
    };

    // ==========================================
    // SEARCH AND FILTER
    // ==========================================

    const filteredOrders = orders.filter((order) => {
        const customerName =
            order.customer?.name ||
            order.shippingAddress?.fullName ||
            "";

        const searchTerm = search.toLowerCase();

        const searchMatch =
            order.orderNumber?.toLowerCase().includes(searchTerm) ||
            customerName.toLowerCase().includes(searchTerm);

        const statusMatch =
            !statusFilter ||
            order.orderStatus === statusFilter;

        return searchMatch && statusMatch;
    });

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <div className="orders-page">

            {/* SIDEBAR */}



            {/* MAIN CONTENT */}

            <main className="orders-main">

                {/* HEADER */}

                <header className="orders-header">
                    <div>
                        <h1>Orders Management</h1>

                        <p>
                            Monitor and manage customer purchases.
                        </p>
                    </div>

                    <button
                        className="orders-refresh"
                        onClick={loadOrders}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "↻ Refresh"}
                    </button>
                </header>

                {/* SUMMARY */}

                <section className="orders-summary">

                    <div>
                        <span>TOTAL ORDERS</span>
                        <h2>{orders.length}</h2>
                    </div>

                    <div>
                        <span>PENDING ORDERS</span>
                        <h2>
                            {orders.filter(
                                order => order.orderStatus === "Pending"
                            ).length}
                        </h2>
                    </div>

                    <div>
                        <span>DELIVERED ORDERS</span>
                        <h2>
                            {orders.filter(
                                order => order.orderStatus === "Delivered"
                            ).length}
                        </h2>
                    </div>

                </section>

                {/* ORDERS TABLE */}

                <section className="orders-card">

                    <div className="orders-card-heading">
                        <div>
                            <h2>All Orders</h2>
                            <p>
                                View customer purchases and manage order status.
                            </p>
                        </div>
                    </div>

                    {/* FILTERS */}

                    <div className="orders-filters">

                        <input
                            type="text"
                            placeholder="Search order number or customer..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                        >
                            <option value="">All Statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>

                    </div>

                    {/* ERROR MESSAGE */}

                    {error && (
                        <div className="orders-error">
                            <strong>Unable to load orders</strong>
                            <p>{error}</p>

                            <button onClick={loadOrders}>
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* LOADING AND TABLE */}

                    {loading ? (

                        <p className="orders-empty">
                            Loading orders...
                        </p>

                    ) : error ? null : filteredOrders.length === 0 ? (

                        <p className="orders-empty">
                            {orders.length === 0
                                ? "No customer orders have been recorded yet."
                                : "No orders match your search or filter."}
                        </p>

                    ) : (

                        <div className="orders-table-wrapper">

                            <table className="orders-table">

                                <thead>
                                    <tr>
                                        <th>ORDER NUMBER</th>
                                        <th>CUSTOMER</th>
                                        <th>DATE</th>
                                        <th>TOTAL</th>
                                        <th>PAYMENT</th>
                                        <th>STATUS</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredOrders.map((order) => (

                                        <tr key={order._id}>

                                            <td>
                                                <strong>
                                                    {order.orderNumber}
                                                </strong>
                                            </td>

                                            <td>
                                                {order.customer?.name ||
                                                    order.shippingAddress?.fullName ||
                                                    "Customer"}
                                            </td>

                                            <td>
                                                {order.createdAt
                                                    ? new Date(
                                                        order.createdAt
                                                    ).toLocaleDateString("en-PH")
                                                    : "N/A"}
                                            </td>

                                            <td>
                                                <strong>
                                                    {formatPrice(order.totalAmount)}
                                                </strong>
                                            </td>

                                            <td>
                                                {order.paymentStatus || "Pending"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`order-status ${order.orderStatus?.toLowerCase()}`}
                                                >
                                                    {order.orderStatus}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="order-action-buttons">

                                                    <button
                                                        type="button"
                                                        className="order-view-btn"
                                                        onClick={() =>
                                                            setSelectedOrder(order)
                                                        }
                                                    >
                                                        View
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="order-delete-btn"
                                                        onClick={() =>
                                                            deleteOrder(order._id)
                                                        }
                                                        disabled={
                                                            order.orderStatus !== "Cancelled"
                                                        }
                                                        title={
                                                            order.orderStatus !== "Cancelled"
                                                                ? "Only cancelled orders can be deleted."
                                                                : "Delete order"
                                                        }
                                                    >
                                                        Delete
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

                {/* ORDER DETAILS MODAL */}

                {selectedOrder && (

                    <div
                        className="order-modal-overlay"
                        onClick={() => setSelectedOrder(null)}
                    >

                        <div
                            className="order-modal"
                            onClick={(e) => e.stopPropagation()}
                        >

                            {/* MODAL HEADER */}

                            <div className="order-modal-header">

                                <div>
                                    <p>ORDER INFORMATION</p>
                                    <h2>{selectedOrder.orderNumber}</h2>
                                </div>

                                <button
                                    type="button"
                                    className="order-modal-close"
                                    onClick={() => setSelectedOrder(null)}
                                >
                                    ×
                                </button>

                            </div>

                            <div className="order-modal-content">

                                {/* ORDER STATUS */}

                                <section className="order-detail-section">

                                    <h3>Order Status</h3>

                                    <div className="order-status-control">

                                        <span
                                            className={`order-status ${selectedOrder.orderStatus?.toLowerCase()}`}
                                        >
                                            {selectedOrder.orderStatus}
                                        </span>

                                        <select
                                            value={selectedOrder.orderStatus || "Pending"}
                                            disabled={updating}
                                            onChange={(e) =>
                                                updateStatus(
                                                    selectedOrder._id,
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Confirmed">Confirmed</option>
                                            <option value="Processing">Processing</option>
                                            <option value="Shipped">Shipped</option>
                                            <option value="Delivered">Delivered</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>

                                    </div>

                                </section>

                                {/* CUSTOMER INFORMATION */}

                                <section className="order-detail-section">

                                    <h3>Customer Information</h3>

                                    <div className="order-detail-grid">

                                        <div>
                                            <span>Full Name</span>
                                            <strong>
                                                {selectedOrder.shippingAddress?.fullName ||
                                                    selectedOrder.customer?.name ||
                                                    "Not provided"}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Email Address</span>
                                            <strong>
                                                {selectedOrder.customer?.email ||
                                                    "Not provided"}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Phone Number</span>
                                            <strong>
                                                {selectedOrder.shippingAddress?.phone ||
                                                    "Not provided"}
                                            </strong>
                                        </div>

                                    </div>

                                </section>

                                {/* SHIPPING ADDRESS */}

                                <section className="order-detail-section">

                                    <h3>Shipping Address</h3>

                                    <p>
                                        {selectedOrder.shippingAddress?.address ||
                                            "Not provided"}
                                    </p>

                                    <p>
                                        {selectedOrder.shippingAddress?.city || ""}
                                        {selectedOrder.shippingAddress?.postalCode
                                            ? `, ${selectedOrder.shippingAddress.postalCode}`
                                            : ""}
                                    </p>

                                </section>

                                {/* PURCHASED PRODUCTS */}

                                <section className="order-detail-section">

                                    <h3>Purchased Products</h3>

                                    <div className="order-items-list">

                                        {selectedOrder.items?.length > 0 ? (

                                            selectedOrder.items.map((item, index) => (

                                                <div
                                                    className="order-item"
                                                    key={item._id || index}
                                                >

                                                    <div className="order-item-info">

                                                        <strong>
                                                            {item.productName ||
                                                                item.product?.name ||
                                                                "Product"}
                                                        </strong>

                                                        <span>
                                                            Size: {item.size || "N/A"} |
                                                            Color: {item.color || "N/A"}
                                                        </span>

                                                        <span>
                                                            Quantity: {item.quantity || 0}
                                                        </span>

                                                    </div>

                                                    <strong>
                                                        {formatPrice(
                                                            item.subtotal ??
                                                            Number(item.price || 0) *
                                                            Number(item.quantity || 0)
                                                        )}
                                                    </strong>

                                                </div>

                                            ))

                                        ) : (

                                            <p>No product details available.</p>

                                        )}

                                    </div>

                                </section>

                                {/* PAYMENT INFORMATION */}

                                <section className="order-detail-section">

                                    <h3>Payment Information</h3>

                                    <div className="order-detail-grid">

                                        <div>
                                            <span>Payment Method</span>
                                            <strong>
                                                {selectedOrder.paymentMethod || "N/A"}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Payment Status</span>
                                            <strong>
                                                {selectedOrder.paymentStatus || "Pending"}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Order Date</span>
                                            <strong>
                                                {selectedOrder.createdAt
                                                    ? new Date(
                                                        selectedOrder.createdAt
                                                    ).toLocaleString("en-PH")
                                                    : "N/A"}
                                            </strong>
                                        </div>

                                    </div>

                                </section>

                                {/* CUSTOMER NOTES */}

                                {selectedOrder.notes && (

                                    <section className="order-detail-section">
                                        <h3>Customer Notes</h3>
                                        <p>{selectedOrder.notes}</p>
                                    </section>

                                )}

                                {/* ORDER TOTAL */}

                                <div className="order-total">
                                    <span>ORDER TOTAL</span>
                                    <strong>
                                        {formatPrice(selectedOrder.totalAmount)}
                                    </strong>
                                </div>

                            </div>

                            {/* MODAL FOOTER */}

                            <div className="order-modal-footer">

                                <button
                                    type="button"
                                    className="order-close-btn"
                                    onClick={() => setSelectedOrder(null)}
                                >
                                    Close Details
                                </button>

                                <button
                                    type="button"
                                    className="order-delete-btn"
                                    onClick={() => deleteOrder(selectedOrder._id)}
                                >
                                    Delete Order
                                </button>

                            </div>



                        </div>

                    </div>

                )}

            </main>

        </div>
    );
}

export default Orders;
