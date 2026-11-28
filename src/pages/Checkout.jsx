
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    createOrder,
    createMayaCheckout,
    getCustomerProfile,
    validateCoupon
} from "../services/api";
import { useCart } from "../context/CartContext";
import "./Checkout.css";

function Checkout() {
    const navigate = useNavigate();

    const {
        cart,
        clearCart
    } = useCart();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isOffline, setIsOffline] = useState(
        () => !navigator.onLine
    );

    const [shipping, setShipping] = useState({
        fullName: "",
        phone: "",
        address: "",
        city: "",
        postalCode: ""
    });

    const [paymentMethod, setPaymentMethod] = useState(
        "Cash on Delivery"
    );

    const [notes, setNotes] = useState("");

    // COUPON STATES
    const [couponCode, setCouponCode] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponError, setCouponError] = useState("");
    const [couponSuccess, setCouponSuccess] = useState("");

    // MONITOR INTERNET CONNECTION
    useEffect(() => {
        function handleOnline() {
            setIsOffline(false);
            setError("");
        }

        function handleOffline() {
            setIsOffline(true);
            setError(
                "You are offline. Please reconnect to the internet before placing your order."
            );
        }

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    // CHECK CUSTOMER LOGIN AND LOAD PROFILE
    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        async function loadProfile() {
            try {
                const data = await getCustomerProfile();
                const user = data.user || data;

                setShipping({
                    fullName: user.name || "",
                    phone: user.phone || "",
                    address: user.address || "",
                    city: user.city || "",
                    postalCode: user.postalCode || ""
                });
            } catch (err) {
                setError(
                    err.message || "Unable to load your profile."
                );
            }
        }

        loadProfile();
    }, [navigate]);

    function handleChange(e) {
        const { name, value } = e.target;

        setShipping((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    const total = cart.reduce(
        (sum, item) =>
            sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
    );

    const discount = appliedCoupon
        ? Number(appliedCoupon.discount || 0)
        : 0;

    const finalTotal = Math.max(0, total - discount);

    const invalidCart = cart.some(
        (item) =>
            !item.productId ||
            !item.variationId ||
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) < 1 ||
            !item.size ||
            !item.color
    );

    // APPLY COUPON
    async function applyCoupon() {
        setCouponError("");
        setCouponSuccess("");

        if (!navigator.onLine) {
            setCouponError("You are offline. Please reconnect first.");
            return;
        }

        const code = couponCode.trim().toUpperCase();

        if (!code) {
            setCouponError("Please enter a coupon code.");
            return;
        }

        if (total <= 0) {
            setCouponError("Your order total is invalid.");
            return;
        }

        try {
            setCouponLoading(true);

            const result = await validateCoupon({
                code,
                orderAmount: total
            });

            if (!result || result.success === false) {
                throw new Error(
                    result?.message || "Unable to apply coupon."
                );
            }

            const discountAmount = Number(result.discount);

            if (
                !Number.isFinite(discountAmount) ||
                discountAmount <= 0
            ) {
                throw new Error("This coupon does not provide a valid discount.");
            }

            setAppliedCoupon({
                code: result.code || result.coupon?.code || code,
                discount: discountAmount
            });

            setCouponCode(code);
            setCouponSuccess("Coupon applied successfully!");
        } catch (err) {
            setAppliedCoupon(null);
            setCouponError(
                err.message || "Invalid coupon code."
            );
        } finally {
            setCouponLoading(false);
        }
    }

    // REMOVE COUPON
    function removeCoupon() {
        setAppliedCoupon(null);
        setCouponCode("");
        setCouponError("");
        setCouponSuccess("");
    }

    // PLACE ORDER
    async function placeOrder(e) {
        e.preventDefault();
        setError("");

        if (!navigator.onLine) {
            setIsOffline(true);
            setError(
                "You are offline. Please reconnect to the internet before placing your order."
            );
            return;
        }

        if (loading) {
            return;
        }

        if (!cart.length) {
            setError("Your shopping cart is empty.");
            return;
        }

        if (invalidCart) {
            setError(
                "Some cart items are missing variation information. Please return to the shop and add them again."
            );
            return;
        }

        if (
            Object.values(shipping).some(
                (value) => !String(value).trim()
            )
        ) {
            setError("Please complete all shipping information.");
            return;
        }

        const orderData = {
            items: cart.map((item) => ({
                product: item.productId,
                variationId: item.variationId,
                size: item.size,
                color: item.color,
                quantity: Number(item.quantity)
            })),

            shippingAddress: {
                fullName: shipping.fullName.trim(),
                phone: shipping.phone.trim(),
                address: shipping.address.trim(),
                city: shipping.city.trim(),
                postalCode: shipping.postalCode.trim()
            },

            paymentMethod,
            notes: notes.trim(),

            // SEND COUPON CODE TO BACKEND
            couponCode: appliedCoupon?.code || ""
        };

        try {
            setLoading(true);

            // MAYA CHECKOUT
            if (paymentMethod === "Maya") {
                const result = await createMayaCheckout(orderData);

                if (
                    !result ||
                    !result.success ||
                    !result.order
                ) {
                    throw new Error(
                        result?.message ||
                        "Unable to start Maya checkout."
                    );
                }

                const redirectUrl =
                    result.redirectUrl ||
                    result.checkoutUrl;

                if (!redirectUrl) {
                    throw new Error(
                        "Maya checkout link was not returned by the server."
                    );
                }

                sessionStorage.setItem(
                    "pendingMayaOrderId",
                    result.order._id
                );

                // Keep cart until payment is confirmed.
                window.location.assign(redirectUrl);
                return;
            }

            // CASH ON DELIVERY AND BANK TRANSFER
            const result = await createOrder(orderData);

            if (!result || !result.success || !result.order) {
                throw new Error(
                    result?.message || "Unable to complete your order."
                );
            }

            clearCart();

            navigate("/order-success", {
                state: {
                    order: result.order
                }
            });

        } catch (err) {
            setError(
                err.message ||
                "Something went wrong while placing your order."
            );
        } finally {
            setLoading(false);
        }
    }

    if (!cart.length) {
        return (
            <main className="checkout-page">
                <h2>Your cart is empty.</h2>
                <Link to="/shop">Return to Shop</Link>
            </main>
        );
    }

    return (
        <main className="checkout-page">

            <div className="checkout-heading">
                <p>STWELVE COLLECTION</p>
                <h1>CHECKOUT</h1>
            </div>

            {/* OFFLINE WARNING */}
            {isOffline && (
                <div className="checkout-error" role="alert">
                    You are currently offline. Checkout and payment
                    are unavailable until your internet connection
                    is restored.
                </div>
            )}

            <form className="checkout-layout" onSubmit={placeOrder}>

                <section className="checkout-form-section">

                    <h2>SHIPPING INFORMATION</h2>

                    <div className="checkout-fields">

                        <label>
                            Full Name
                            <input
                                name="fullName"
                                value={shipping.fullName}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Phone Number
                            <input
                                name="phone"
                                type="tel"
                                value={shipping.phone}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label className="checkout-full">
                            Complete Address
                            <textarea
                                name="address"
                                value={shipping.address}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            City
                            <input
                                name="city"
                                value={shipping.city}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Postal Code
                            <input
                                name="postalCode"
                                value={shipping.postalCode}
                                onChange={handleChange}
                                required
                            />
                        </label>

                    </div>

                    <h2 className="checkout-subheading">
                        PAYMENT METHOD
                    </h2>

                    <div className="payment-options">

                        {[
                            "Cash on Delivery",
                            "Maya",
                            "Bank Transfer"
                        ].map((method) => (
                            <label key={method}>
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value={method}
                                    checked={paymentMethod === method}
                                    onChange={(e) =>
                                        setPaymentMethod(e.target.value)
                                    }
                                />
                                {method}
                            </label>
                        ))}

                    </div>

                    <label className="checkout-notes">
                        Order Notes (Optional)

                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Additional instructions..."
                            maxLength={500}
                        />
                    </label>

                    {error && (
                        <p className="checkout-error" role="alert">
                            {error}
                        </p>
                    )}

                </section>

                <aside className="checkout-summary">

                    <h2>YOUR ORDER</h2>

                    {cart.map((item) => (
                        <div
                            className="checkout-item"
                            key={item.variationId}
                        >
                            <div>
                                <strong>{item.name}</strong>
                                <p>
                                    {item.size} / {item.color} × {item.quantity}
                                </p>
                            </div>

                            <span>
                                ₱{(
                                    Number(item.price) *
                                    Number(item.quantity)
                                ).toLocaleString("en-PH", {
                                    minimumFractionDigits: 2
                                })}
                            </span>
                        </div>
                    ))}

                    {/* COUPON SECTION */}
                    <div className="checkout-coupon">

                        <h3>HAVE A COUPON?</h3>

                        {!appliedCoupon ? (
                            <>
                                <div className="coupon-input-group">
                                    <input
                                        type="text"
                                        value={couponCode}
                                        onChange={(e) => {
                                            setCouponCode(e.target.value.toUpperCase());
                                            setCouponError("");
                                            setCouponSuccess("");
                                        }}
                                        placeholder="Enter coupon code"
                                        disabled={couponLoading || loading}
                                    />

                                    <button
                                        type="button"
                                        onClick={applyCoupon}
                                        disabled={
                                            couponLoading ||
                                            loading ||
                                            isOffline ||
                                            !couponCode.trim()
                                        }
                                    >
                                        {couponLoading ? "CHECKING..." : "APPLY"}
                                    </button>
                                </div>

                                {couponError && (
                                    <p className="coupon-error" role="alert">
                                        {couponError}
                                    </p>
                                )}
                            </>
                        ) : (
                            <div className="coupon-applied">
                                <div>
                                    <strong>{appliedCoupon.code}</strong>
                                    <p>{couponSuccess}</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={removeCoupon}
                                    disabled={loading}
                                >
                                    REMOVE
                                </button>
                            </div>
                        )}

                    </div>

                    {/* ORDER SUBTOTAL */}
                    <div className="checkout-total">
                        <span>Subtotal</span>

                        <strong>
                            ₱{total.toLocaleString("en-PH", {
                                minimumFractionDigits: 2
                            })}
                        </strong>
                    </div>

                    {/* COUPON DISCOUNT */}
                    {appliedCoupon && (
                        <div className="checkout-discount">
                            <span>
                                Discount ({appliedCoupon.code})
                            </span>

                            <strong>
                                - ₱{discount.toLocaleString("en-PH", {
                                    minimumFractionDigits: 2
                                })}
                            </strong>
                        </div>
                    )}

                    {/* FINAL TOTAL */}
                    <div className="checkout-total checkout-final-total">
                        <span>Total</span>

                        <strong>
                            ₱{finalTotal.toLocaleString("en-PH", {
                                minimumFractionDigits: 2
                            })}
                        </strong>
                    </div>

                    <p className="checkout-payment-note">
                        Your order total and coupon discount will be
                        recalculated and verified by our server before
                        the order is accepted.
                    </p>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            invalidCart ||
                            isOffline ||
                            couponLoading
                        }
                    >
                        {isOffline
                            ? "OFFLINE - CHECKOUT UNAVAILABLE"
                            : loading
                                ? paymentMethod === "Maya"
                                    ? "CONNECTING TO MAYA..."
                                    : "PLACING ORDER..."
                                : paymentMethod === "Maya"
                                    ? "PAY WITH MAYA"
                                    : "PLACE ORDER"}
                    </button>

                    <Link to="/cart">Return to Cart</Link>

                </aside>

            </form>
        </main>
    );
}

export default Checkout;
