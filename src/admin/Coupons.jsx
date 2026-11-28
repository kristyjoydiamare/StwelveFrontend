
import { useEffect, useState } from "react";
import { API_URL } from "../services/api";

function Coupons() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [showModal, setShowModal] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const initialForm = {
        code: "",
        description: "",
        discountType: "Percentage",
        discountValue: "",
        minimumOrderAmount: 0,
        maximumDiscount: "",
        usageLimit: "",
        startDate: new Date().toISOString().split("T")[0],
        expiryDate: "",
        isActive: true
    };

    const [form, setForm] = useState(initialForm);

    const getToken = () => localStorage.getItem("token");

    const request = async (endpoint, options = {}) => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`,
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Something went wrong.");
        }

        return data;
    };

    const loadCoupons = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await request("/coupons");
            setCoupons(data.coupons || []);
        } catch (err) {
            setError(err.message || "Unable to load coupons.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCoupons();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const openCreateModal = () => {
        setEditingCoupon(null);
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    const openEditModal = (coupon) => {
        setEditingCoupon(coupon);

        setForm({
            code: coupon.code || "",
            description: coupon.description || "",
            discountType: coupon.discountType || "Percentage",
            discountValue: coupon.discountValue ?? "",
            minimumOrderAmount: coupon.minimumOrderAmount ?? 0,
            maximumDiscount: coupon.maximumDiscount ?? "",
            usageLimit: coupon.usageLimit ?? "",
            startDate: coupon.startDate
                ? new Date(coupon.startDate).toLocaleDateString("en-CA")
                : "",
            expiryDate: coupon.expiryDate
                ? new Date(coupon.expiryDate).toLocaleDateString("en-CA")
                : "",
            isActive: coupon.isActive ?? true
        });

        setError("");
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const payload = {
                code: form.code.trim().toUpperCase(),
                description: form.description,
                discountType: form.discountType,
                discountValue: Number(form.discountValue),
                minimumOrderAmount: Number(form.minimumOrderAmount),
                maximumDiscount:
                    form.maximumDiscount === ""
                        ? null
                        : Number(form.maximumDiscount),
                usageLimit:
                    form.usageLimit === ""
                        ? null
                        : Number(form.usageLimit),
                startDate: form.startDate,
                expiryDate: form.expiryDate || null,
                isActive: form.isActive
            };

            const endpoint = editingCoupon
                ? `/coupons/${editingCoupon._id}`
                : "/coupons";

            const method = editingCoupon ? "PUT" : "POST";

            const data = await request(endpoint, {
                method,
                body: JSON.stringify(payload)
            });

            setMessage(data.message || "Coupon saved successfully.");
            setShowModal(false);
            await loadCoupons();
        } catch (err) {
            setError(err.message || "Unable to save coupon.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (coupon) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete coupon "${coupon.code}"?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            const data = await request(`/coupons/${coupon._id}`, {
                method: "DELETE"
            });

            setMessage(data.message || "Coupon deleted successfully.");
            await loadCoupons();
        } catch (err) {
            setError(err.message || "Unable to delete coupon.");
        }
    };

    const filteredCoupons = coupons.filter((coupon) => {
        const matchesSearch =
            coupon.code.toLowerCase().includes(search.toLowerCase()) ||
            (coupon.description || "")
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" ||
            (filter === "Active" && coupon.isActive) ||
            (filter === "Inactive" && !coupon.isActive);

        return matchesSearch && matchesFilter;
    });

    const formatCurrency = (amount) =>
        `₱${Number(amount || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const formatDate = (date) => {
        if (!date) return "No expiration";
        return new Date(date).toLocaleDateString("en-PH");
    };

    const getStatus = (coupon) => {
        if (!coupon.isActive) return "Inactive";

        if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
            return "Expired";
        }

        if (
            coupon.usageLimit !== null &&
            coupon.usageLimit !== undefined &&
            coupon.usageCount >= coupon.usageLimit
        ) {
            return "Limit Reached";
        }

        return "Active";
    };

    return (
        <div className="coupons-page">
            <style>{`
                .coupons-page {
                    min-height: 100vh;
                    width: 100%;
                    padding: 32px;
                    background: #08070d;
                    color: #ffffff;
                    font-family: "Inter", "Segoe UI", Arial, sans-serif;
                    box-sizing: border-box;
                }

                .coupons-page * {
                    box-sizing: border-box;
                }

                .coupons-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 28px;
                    flex-wrap: wrap;
                }

                .coupons-header h1 {
                    font-size: 28px;
                    margin: 0 0 8px;
                    font-weight: 800;
                    color: #ffffff;
                }

                .coupons-header p {
                    color: #b8a9c5;
                    margin: 0;
                    font-size: 14px;
                }

                .coupon-primary-btn {
                    background: linear-gradient(110deg, #873cff, #bd48ef, #ed69ca);
                    color: #ffffff;
                    border: none;
                    padding: 13px 20px;
                    border-radius: 9px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.2s ease;
                    box-shadow: 0 5px 18px rgba(168, 85, 247, 0.2);
                }

                .coupon-primary-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 7px 22px rgba(168, 85, 247, 0.35);
                }

                .coupon-primary-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }

                .coupon-stats {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 18px;
                    margin-bottom: 25px;
                }

                .coupon-stat {
                    background: #100d18;
                    border: 1px solid #453052;
                    border-radius: 13px;
                    padding: 22px;
                    transition: 0.2s ease;
                }

                .coupon-stat:hover {
                    border-color: #a855f7;
                    transform: translateY(-2px);
                }

                .coupon-stat span {
                    color: #b8a9c5;
                    font-size: 13px;
                }

                .coupon-stat h2 {
                    color: #ffffff;
                    font-size: 27px;
                    margin: 12px 0 0;
                    font-weight: 800;
                }

                .coupon-toolbar {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 18px;
                    flex-wrap: wrap;
                }

                .coupon-toolbar input,
                .coupon-toolbar select {
                    background: #181321;
                    color: #ffffff;
                    border: 1px solid #453052;
                    border-radius: 8px;
                    padding: 12px 14px;
                    font-size: 14px;
                    outline: none;
                }

                .coupon-toolbar input {
                    flex: 1;
                    min-width: 200px;
                }

                .coupon-toolbar input::placeholder {
                    color: #8f819c;
                }

                .coupon-toolbar input:focus,
                .coupon-toolbar select:focus {
                    border-color: #a855f7;
                    box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.12);
                }

                .coupon-toolbar select option,
                .coupon-form-group select option {
                    background: #181321;
                    color: #ffffff;
                }

                .coupon-table-wrap {
                    background: #100d18;
                    border: 1px solid #453052;
                    border-radius: 13px;
                    overflow-x: auto;
                }

                .coupon-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 850px;
                }

                .coupon-table th,
                .coupon-table td {
                    padding: 17px 18px;
                    text-align: left;
                    border-bottom: 1px solid #292033;
                    font-size: 13px;
                    color: #e8e0ef;
                }

                .coupon-table th {
                    color: #b8a9c5;
                    background: #181321;
                    font-size: 11px;
                    text-transform: uppercase;
                    letter-spacing: .6px;
                }

                .coupon-table tbody tr {
                    transition: background 0.2s ease;
                }

                .coupon-table tbody tr:hover {
                    background: #181321;
                }

                .coupon-table tbody tr:last-child td {
                    border-bottom: none;
                }

                .coupon-code {
                    color: #d8b4fe;
                    font-weight: 800;
                    letter-spacing: 1px;
                }

                .coupon-description {
                    color: #a99ab5;
                    margin-top: 5px;
                    max-width: 180px;
                }

                .coupon-status {
                    display: inline-block;
                    padding: 6px 10px;
                    border-radius: 20px;
                    font-size: 11px;
                    font-weight: 700;
                    background: #292033;
                    color: #d8c5e8;
                    white-space: nowrap;
                }

                .coupon-status.active {
                    background: rgba(34, 211, 238, 0.13);
                    color: #67e8f9;
                    border: 1px solid rgba(34, 211, 238, 0.25);
                }

                .coupon-status.expired,
                .coupon-status.inactive,
                .coupon-status.limit-reached {
                    background: rgba(239, 68, 68, 0.12);
                    color: #fca5a5;
                    border: 1px solid rgba(239, 68, 68, 0.22);
                }

                .coupon-actions {
                    display: flex;
                    gap: 8px;
                }

                .coupon-action-btn {
                    border: 1px solid #453052;
                    background: #181321;
                    color: #d8c5e8;
                    border-radius: 7px;
                    padding: 8px 11px;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 700;
                    transition: 0.2s ease;
                }

                .coupon-action-btn:hover {
                    background: #292033;
                    border-color: #a855f7;
                    color: #ffffff;
                }

                .coupon-action-btn.delete {
                    color: #fca5a5;
                    border-color: rgba(239, 68, 68, 0.25);
                }

                .coupon-action-btn.delete:hover {
                    background: rgba(239, 68, 68, 0.13);
                    border-color: #ef4444;
                }

                .coupon-empty {
                    text-align: center !important;
                    padding: 45px 20px !important;
                    color: #a99ab5 !important;
                }

                .coupon-alert {
                    padding: 13px 16px;
                    border-radius: 9px;
                    margin-bottom: 18px;
                    font-size: 13px;
                }

                .coupon-alert.success {
                    background: rgba(34, 211, 238, 0.1);
                    color: #67e8f9;
                    border: 1px solid rgba(34, 211, 238, 0.25);
                }

                .coupon-alert.error {
                    background: rgba(239, 68, 68, 0.1);
                    color: #fca5a5;
                    border: 1px solid rgba(239, 68, 68, 0.25);
                }

                .coupon-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 1000;
                    background: rgba(0, 0, 0, 0.78);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 20px;
                    overflow-y: auto;
                    backdrop-filter: blur(5px);
                }

                .coupon-modal {
                    background: #100d18;
                    color: #ffffff;
                    border: 1px solid #453052;
                    width: 100%;
                    max-width: 650px;
                    max-height: 90vh;
                    overflow-y: auto;
                    border-radius: 15px;
                    padding: 28px;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                }

                .coupon-modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 24px;
                }

                .coupon-modal-header h2 {
                    margin: 0;
                    font-size: 22px;
                    color: #ffffff;
                }

                .coupon-close {
                    background: #181321;
                    border: 1px solid #453052;
                    color: #ffffff;
                    width: 35px;
                    height: 35px;
                    border-radius: 8px;
                    font-size: 23px;
                    cursor: pointer;
                }

                .coupon-close:hover {
                    background: #292033;
                    border-color: #a855f7;
                }

                .coupon-form-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 17px;
                }

                .coupon-form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 7px;
                }

                .coupon-form-group.full {
                    grid-column: 1 / -1;
                }

                .coupon-form-group label {
                    font-size: 12px;
                    font-weight: 700;
                    color: #d8c5e8;
                }

                .coupon-form-group input,
                .coupon-form-group select,
                .coupon-form-group textarea {
                    width: 100%;
                    box-sizing: border-box;
                    background: #181321;
                    color: #ffffff;
                    border: 1px solid #453052;
                    border-radius: 8px;
                    padding: 11px;
                    font-size: 13px;
                    outline: none;
                    font-family: inherit;
                }

                .coupon-form-group input::placeholder,
                .coupon-form-group textarea::placeholder {
                    color: #8f819c;
                }

                .coupon-form-group input:focus,
                .coupon-form-group select:focus,
                .coupon-form-group textarea:focus {
                    border-color: #a855f7;
                    box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.12);
                }

                .coupon-form-group input[type="date"] {
                    color-scheme: dark;
                }

                .coupon-checkbox {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-top: 20px;
                    font-size: 13px;
                    color: #d8c5e8;
                    cursor: pointer;
                }

                .coupon-checkbox input {
                    accent-color: #a855f7;
                    width: 16px;
                    height: 16px;
                    cursor: pointer;
                }

                .coupon-modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    margin-top: 25px;
                }

                .coupon-secondary-btn {
                    background: #181321;
                    color: #d8c5e8;
                    border: 1px solid #453052;
                    padding: 12px 18px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 700;
                }

                .coupon-secondary-btn:hover {
                    background: #292033;
                    border-color: #a855f7;
                    color: #ffffff;
                }

                @media (max-width: 700px) {
                    .coupons-page {
                        padding: 18px;
                    }

                    .coupons-header h1 {
                        font-size: 23px;
                    }

                    .coupon-stats {
                        grid-template-columns: 1fr;
                    }

                    .coupon-form-grid {
                        grid-template-columns: 1fr;
                    }

                    .coupon-form-group.full {
                        grid-column: auto;
                    }

                    .coupon-modal {
                        padding: 20px;
                    }
                }

                @media (max-width: 480px) {
                    .coupons-page {
                        padding: 14px;
                    }

                    .coupons-header {
                        align-items: flex-start;
                    }

                    .coupon-primary-btn {
                        width: 100%;
                    }

                    .coupon-modal-actions {
                        flex-direction: column-reverse;
                    }

                    .coupon-modal-actions button {
                        width: 100%;
                    }
                }
            `}</style>

            <div className="coupons-header">
                <div>
                    <h1>Coupon Management</h1>
                    <p>Create and manage promotional discounts for your customers.</p>
                </div>

                <button className="coupon-primary-btn" onClick={openCreateModal}>
                    + Create Coupon
                </button>
            </div>

            {message && (
                <div className="coupon-alert success">{message}</div>
            )}

            {error && !showModal && (
                <div className="coupon-alert error">{error}</div>
            )}

            <div className="coupon-stats">
                <div className="coupon-stat">
                    <span>Total Coupons</span>
                    <h2>{coupons.length}</h2>
                </div>

                <div className="coupon-stat">
                    <span>Active Coupons</span>
                    <h2>{coupons.filter(c => getStatus(c) === "Active").length}</h2>
                </div>

                <div className="coupon-stat">
                    <span>Total Uses</span>
                    <h2>
                        {coupons.reduce(
                            (total, coupon) => total + (coupon.usageCount || 0),
                            0
                        )}
                    </h2>
                </div>
            </div>

            <div className="coupon-toolbar">
                <input
                    type="text"
                    placeholder="Search coupon code or description..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="All">All Coupons</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>
            </div>

            <div className="coupon-table-wrap">
                <table className="coupon-table">
                    <thead>
                        <tr>
                            <th>Coupon</th>
                            <th>Discount</th>
                            <th>Minimum Order</th>
                            <th>Usage</th>
                            <th>Expiration</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="coupon-empty">
                                    Loading coupons...
                                </td>
                            </tr>
                        ) : filteredCoupons.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="coupon-empty">
                                    No coupons found.
                                </td>
                            </tr>
                        ) : (
                            filteredCoupons.map((coupon) => {
                                const status = getStatus(coupon);

                                return (
                                    <tr key={coupon._id}>
                                        <td>
                                            <div className="coupon-code">
                                                {coupon.code}
                                            </div>
                                            <div className="coupon-description">
                                                {coupon.description || "No description"}
                                            </div>
                                        </td>

                                        <td>
                                            {coupon.discountType === "Percentage"
                                                ? `${coupon.discountValue}%`
                                                : formatCurrency(coupon.discountValue)}
                                        </td>

                                        <td>
                                            {formatCurrency(coupon.minimumOrderAmount)}
                                        </td>

                                        <td>
                                            {coupon.usageCount || 0} /{" "}
                                            {coupon.usageLimit ?? "Unlimited"}
                                        </td>

                                        <td>{formatDate(coupon.expiryDate)}</td>

                                        <td>
                                            <span className={`coupon-status ${status.toLowerCase().replace(" ", "-")}`}>
                                                {status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="coupon-actions">
                                                <button
                                                    className="coupon-action-btn"
                                                    onClick={() => openEditModal(coupon)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="coupon-action-btn delete"
                                                    onClick={() => handleDelete(coupon)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div
                    className="coupon-modal-overlay"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowModal(false);
                        }
                    }}
                >
                    <div className="coupon-modal">
                        <div className="coupon-modal-header">
                            <h2>
                                {editingCoupon ? "Edit Coupon" : "Create Coupon"}
                            </h2>

                            <button
                                className="coupon-close"
                                onClick={() => setShowModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        {error && (
                            <div className="coupon-alert error">{error}</div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="coupon-form-grid">
                                <div className="coupon-form-group">
                                    <label>Coupon Code *</label>
                                    <input
                                        name="code"
                                        value={form.code}
                                        onChange={handleChange}
                                        placeholder="e.g. STWELVE20"
                                        required
                                    />
                                </div>

                                <div className="coupon-form-group">
                                    <label>Discount Type *</label>
                                    <select
                                        name="discountType"
                                        value={form.discountType}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="Percentage">Percentage</option>
                                        <option value="Fixed">Fixed Amount</option>
                                    </select>
                                </div>

                                <div className="coupon-form-group">
                                    <label>Discount Value *</label>
                                    <input
                                        type="number"
                                        name="discountValue"
                                        value={form.discountValue}
                                        onChange={handleChange}
                                        min="0.01"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="coupon-form-group">
                                    <label>Minimum Order Amount</label>
                                    <input
                                        type="number"
                                        name="minimumOrderAmount"
                                        value={form.minimumOrderAmount}
                                        onChange={handleChange}
                                        min="0"
                                    />
                                </div>

                                {form.discountType === "Percentage" && (
                                    <div className="coupon-form-group">
                                        <label>Maximum Discount (Optional)</label>
                                        <input
                                            type="number"
                                            name="maximumDiscount"
                                            value={form.maximumDiscount}
                                            onChange={handleChange}
                                            min="0"
                                            placeholder="No maximum"
                                        />
                                    </div>
                                )}

                                <div className="coupon-form-group">
                                    <label>Usage Limit (Optional)</label>
                                    <input
                                        type="number"
                                        name="usageLimit"
                                        value={form.usageLimit}
                                        onChange={handleChange}
                                        min="1"
                                        placeholder="Unlimited"
                                    />
                                </div>

                                <div className="coupon-form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        name="startDate"
                                        value={form.startDate}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="coupon-form-group">
                                    <label>Expiration Date (Optional)</label>
                                    <input
                                        type="date"
                                        name="expiryDate"
                                        value={form.expiryDate}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="coupon-form-group full">
                                    <label>Description</label>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows="3"
                                        placeholder="Describe this promotion..."
                                    />
                                </div>
                            </div>

                            <label className="coupon-checkbox">
                                <input
                                    type="checkbox"
                                    name="isActive"
                                    checked={form.isActive}
                                    onChange={handleChange}
                                />
                                Coupon is active
                            </label>

                            <div className="coupon-modal-actions">
                                <button
                                    type="button"
                                    className="coupon-secondary-btn"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="coupon-primary-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingCoupon
                                            ? "Update Coupon"
                                            : "Create Coupon"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Coupons;
