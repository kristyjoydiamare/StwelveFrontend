
import { useEffect, useState } from "react";
import { API_URL } from "../services/api";
import "./InventoryReservations.css";

function InventoryReservations() {
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");

    async function loadReservations() {
        try {
            setLoading(true);
            setMessage("");

            const response = await fetch(`${API_URL}/reservations`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load reservations.");
            }

            setReservations(data.reservations || []);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function updateStatus(id, status) {
        try {
            setMessage("");

            const response = await fetch(`${API_URL}/reservations/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to update reservation.");
            }

            setMessage("Reservation updated successfully.");
            await loadReservations();
        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        loadReservations();
    }, []);

    const filteredReservations = reservations.filter((item) => {
        const customer = item.customer?.username || item.customer?.name || "";
        const product = item.product?.name || "";

        const matchesSearch =
            customer.toLowerCase().includes(search.toLowerCase()) ||
            product.toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" || item.status === filter;

        return matchesSearch && matchesFilter;
    });

    const total = reservations.length;
    const reserved = reservations.filter(
        (item) => item.status === "Reserved"
    ).length;
    const confirmed = reservations.filter(
        (item) => item.status === "Confirmed"
    ).length;
    const expired = reservations.filter(
        (item) => item.status === "Expired"
    ).length;

    return (
        <div className="reservations-page">
            <div className="reservations-header">
                <div>
                    <p className="reservation-eyebrow">STWELVE COLLECTION</p>
                    <h1>Inventory Reservations</h1>
                    <p>Manage customer product reservations.</p>
                </div>

                <button
                    className="reservation-refresh"
                    onClick={loadReservations}
                >
                    ↻ Refresh
                </button>
            </div>

            <div className="reservation-stats">
                <div className="reservation-stat">
                    <span>Total Reservations</span>
                    <strong>{total}</strong>
                </div>

                <div className="reservation-stat">
                    <span>Reserved</span>
                    <strong>{reserved}</strong>
                </div>

                <div className="reservation-stat">
                    <span>Confirmed</span>
                    <strong>{confirmed}</strong>
                </div>

                <div className="reservation-stat">
                    <span>Expired</span>
                    <strong>{expired}</strong>
                </div>
            </div>

            <div className="reservation-panel">
                <div className="reservation-toolbar">
                    <input
                        type="text"
                        placeholder="Search customer or product..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Released">Released</option>
                        <option value="Expired">Expired</option>
                    </select>
                </div>

                {message && (
                    <div className="reservation-message">
                        {message}
                    </div>
                )}

                {loading ? (
                    <p className="reservation-empty">Loading reservations...</p>
                ) : (
                    <div className="reservation-table-wrapper">
                        <table className="reservation-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Product</th>
                                    <th>Variation ID</th>
                                    <th>Quantity</th>
                                    <th>Expiry Date</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredReservations.length > 0 ? (
                                    filteredReservations.map((item) => (
                                        <tr key={item._id}>
                                            <td>
                                                {item.customer?.username ||
                                                    item.customer?.name ||
                                                    item.customer?.email ||
                                                    "Customer"}
                                            </td>

                                            <td>{item.product?.name || "Product"}</td>

                                            <td>
                                                {item.variationId
                                                    ? String(item.variationId).slice(-8)
                                                    : "—"}
                                            </td>

                                            <td>{item.quantity}</td>

                                            <td>
                                                {item.expiresAt
                                                    ? new Date(item.expiresAt).toLocaleString()
                                                    : "—"}
                                            </td>

                                            <td>
                                                <span className={`reservation-status ${String(item.status || "Reserved").toLowerCase()}`}>
                                                    {item.status || "Reserved"}
                                                </span>
                                            </td>

                                            <td>
                                                <select
                                                    value={item.status || "Reserved"}
                                                    onChange={(e) =>
                                                        updateStatus(item._id, e.target.value)
                                                    }
                                                >
                                                    <option value="Reserved">Reserved</option>
                                                    <option value="Confirmed">Confirmed</option>
                                                    <option value="Released">Released</option>
                                                    <option value="Expired">Expired</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="reservation-empty">
                                            No reservations found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default InventoryReservations;
