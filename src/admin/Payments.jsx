
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../services/api";
import "./payment.css";

function Payments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedStatuses, setSelectedStatuses] = useState({});
    const [savingId, setSavingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const token = localStorage.getItem("token");

    // LOAD ACTUAL PAYMENT RECORDS
    async function loadPayments() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/payments`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load payments."
                );
            }

            const loadedPayments = data.payments || [];

            setPayments(loadedPayments);

            const statuses = {};

            loadedPayments.forEach(payment => {
                statuses[payment._id] = payment.status || "Pending";
            });

            setSelectedStatuses(statuses);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPayments();
    }, []);

    // UPDATE PAYMENT STATUS
    async function updatePaymentStatus(paymentId) {
        try {
            setSavingId(paymentId);
            setError("");
            setMessage("");

            const response = await fetch(
                `${API_URL}/payments/${paymentId}/status`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status: selectedStatuses[paymentId]
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update payment status."
                );
            }

            setMessage("Payment status updated successfully!");

            await loadPayments();

        } catch (err) {
            setError(err.message);
        } finally {
            setSavingId(null);
        }
    }

    // DELETE PAYMENT
    async function deletePayment(paymentId, status) {
        if (status === "Paid") {
            setError("Paid payment records cannot be deleted.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this payment record? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setDeletingId(paymentId);
            setError("");
            setMessage("");

            const response = await fetch(
                `${API_URL}/payments/${paymentId}`,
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
                    data.message || "Unable to delete payment."
                );
            }

            setMessage("Payment record deleted successfully!");

            await loadPayments();

        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    }

    // FORMAT PAYMENT RECORDS FOR DISPLAY
    const formattedPayments = payments.map(payment => ({
        id: payment._id,
        orderNumber:
            payment.order?.orderNumber ||
            payment.order?._id ||
            "N/A",
        customer:
            payment.order?.shippingAddress?.fullName ||
            payment.customer?.name ||
            "Unknown Customer",
        email: payment.customer?.email || "No email",
        method: payment.paymentMethod || "Not specified",
        amount: Number(payment.amount || 0),
        status: payment.status || "Pending",
        date: payment.paymentDate || payment.createdAt
    }));

    // SEARCH AND FILTER
    const filteredPayments = formattedPayments.filter(payment => {
        const matchesSearch =
            String(payment.orderNumber)
                .toLowerCase()
                .includes(search.toLowerCase()) ||
            payment.customer.toLowerCase().includes(search.toLowerCase()) ||
            payment.method.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            payment.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // STATISTICS
    const totalAmount = formattedPayments.reduce(
        (total, payment) => total + payment.amount,
        0
    );

    const paidAmount = formattedPayments
        .filter(payment => payment.status === "Paid")
        .reduce((total, payment) => total + payment.amount, 0);

    const pendingCount = formattedPayments.filter(
        payment => payment.status === "Pending"
    ).length;

    function formatDate(date) {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-PH", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    function formatCurrency(amount) {
        return `₱${amount.toLocaleString("en-PH", {
            minimumFractionDigits: 2
        })}`;
    }

    function getStatusClass(status) {
        switch (status) {
            case "Paid":
                return "payments-status-paid";
            case "Failed":
                return "payments-status-failed";
            case "Refunded":
                return "payments-status-refunded";
            default:
                return "payments-status-pending";
        }
    }

    return (
        <div className="payments-page">

            {/* HEADER */}
            <div className="payments-header">
                <div>
                    <h1 className="payments-title">
                        Payments
                    </h1>

                    <p className="payments-subtitle">
                        Monitor customer payment information and transactions.
                    </p>
                </div>

                <Link to="/admin" className="payments-back-button">
                    ← Dashboard
                </Link>
            </div>

            {/* STATISTICS */}
            <div className="payments-stats">

                <div className="payments-stat-card">
                    <span>Total Transactions</span>
                    <h2>{formattedPayments.length}</h2>
                    <small>Recorded payments</small>
                </div>

                <div className="payments-stat-card">
                    <span>Total Payment Amount</span>
                    <h2>{formatCurrency(totalAmount)}</h2>
                    <small>All recorded payments</small>
                </div>

                <div className="payments-stat-card">
                    <span>Paid Amount</span>
                    <h2>{formatCurrency(paidAmount)}</h2>
                    <small>Payments marked as paid</small>
                </div>

                <div className="payments-stat-card">
                    <span>Pending Payments</span>
                    <h2>{pendingCount}</h2>
                    <small>Awaiting payment</small>
                </div>

            </div>

            {/* PAYMENT RECORDS */}
            <section className="payments-panel">

                <div className="payments-panel-header">
                    <div>
                        <h2>Payment Records</h2>
                        <p>Actual payment transactions from customers.</p>
                    </div>

                    <button
                        className="payments-refresh-button"
                        onClick={loadPayments}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {/* SEARCH AND FILTER */}
                <div className="payments-filters">

                    <input
                        className="payments-search"
                        type="text"
                        placeholder="Search order, customer, or method..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />

                    <select
                        className="payments-select"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Failed">Failed</option>
                        <option value="Refunded">Refunded</option>
                    </select>

                </div>

                {/* NOTIFICATIONS */}
                {error && (
                    <div className="payments-error">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="payments-success">
                        {message}
                    </div>
                )}

                {/* PAYMENT TABLE */}
                {loading ? (
                    <p className="payments-message">
                        Loading payment records...
                    </p>
                ) : filteredPayments.length === 0 ? (
                    <p className="payments-message">
                        No payment records found.
                    </p>
                ) : (

                    <div className="payments-table-wrapper">
                        <table className="payments-table">

                            <thead>
                                <tr>
                                    <th>ORDER NUMBER</th>
                                    <th>CUSTOMER</th>
                                    <th>PAYMENT METHOD</th>
                                    <th>AMOUNT</th>
                                    <th>STATUS</th>
                                    <th>DATE</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPayments.map(payment => (

                                    <tr key={payment.id}>

                                        <td>
                                            <strong>
                                                {payment.orderNumber}
                                            </strong>
                                        </td>

                                        <td>
                                            <strong>
                                                {payment.customer}
                                            </strong>

                                            <small className="payments-email">
                                                {payment.email}
                                            </small>
                                        </td>

                                        <td>{payment.method}</td>

                                        <td>
                                            <strong>
                                                {formatCurrency(payment.amount)}
                                            </strong>
                                        </td>

                                        <td>
                                            <span className={`payments-status ${getStatusClass(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(payment.date)}
                                        </td>

                                        <td>
                                            <div className="payments-action-cell">

                                                <select
                                                    className="payments-status-select"
                                                    value={
                                                        selectedStatuses[payment.id] ||
                                                        payment.status
                                                    }
                                                    onChange={e =>
                                                        setSelectedStatuses(previous => ({
                                                            ...previous,
                                                            [payment.id]: e.target.value
                                                        }))
                                                    }
                                                >
                                                    <option value="Pending">
                                                        Pending
                                                    </option>

                                                    <option value="Paid">
                                                        Paid
                                                    </option>

                                                    <option value="Failed">
                                                        Failed
                                                    </option>

                                                    <option value="Refunded">
                                                        Refunded
                                                    </option>
                                                </select>

                                                <button
                                                    className="payments-save-button"
                                                    onClick={() =>
                                                        updatePaymentStatus(payment.id)
                                                    }
                                                    disabled={savingId === payment.id}
                                                >
                                                    {savingId === payment.id
                                                        ? "Saving..."
                                                        : "Save"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="payments-delete-button"
                                                    onClick={() =>
                                                        deletePayment(
                                                            payment.id,
                                                            payment.status
                                                        )
                                                    }
                                                    disabled={
                                                        payment.status === "Paid" ||
                                                        deletingId === payment.id
                                                    }
                                                    title={
                                                        payment.status === "Paid"
                                                            ? "Paid payment records cannot be deleted."
                                                            : "Delete payment"
                                                    }
                                                >
                                                    {deletingId === payment.id
                                                        ? "Deleting..."
                                                        : "Delete"}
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
        </div>
    );
}

export default Payments;
