import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, XCircle, Clock, AlertCircle, ShoppingBag } from "lucide-react";
import { getMayaPaymentStatus } from "../services/api";

function PaymentResult() {
    const [searchParams] = useSearchParams();

    const [status, setStatus] = useState("Checking");
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");

    const orderId =
        searchParams.get("orderId") ||
        sessionStorage.getItem("pendingMayaOrderId");

    useEffect(() => {
        let active = true;
        let timeoutId;
        let attempts = 0;

        async function checkPayment() {
            if (!orderId) {
                setStatus("Unavailable");
                setError("We could not find your order reference.");
                return;
            }

            try {
                const data = await getMayaPaymentStatus(orderId);

                if (!active) return;

                const orderData =
                    data?.order ||
                    data?.data?.order ||
                    data?.data ||
                    data;

                const paymentData =
                    data?.payment ||
                    data?.data?.payment ||
                    {};

                setOrder(orderData);

                const paymentStatus = String(
                    orderData?.paymentStatus ||
                    paymentData?.status ||
                    data?.paymentStatus ||
                    ""
                ).toLowerCase();

                const checkoutStatus = String(
                    paymentData?.checkoutStatus ||
                    orderData?.checkoutStatus ||
                    ""
                ).toLowerCase();

                if (
                    ["paid", "completed", "success", "succeeded"]
                        .includes(paymentStatus) ||
                    ["paid", "completed", "success", "succeeded"]
                        .includes(checkoutStatus)
                ) {
                    setStatus("Paid");

                    sessionStorage.removeItem("pendingMayaOrderId");

                    window.dispatchEvent(
                        new Event("cartUpdated")
                    );

                    return;
                }

                if (
                    ["failed", "cancelled", "canceled", "expired"]
                        .includes(paymentStatus) ||
                    ["failed", "cancelled", "canceled", "expired"]
                        .includes(checkoutStatus)
                ) {
                    setStatus("Failed");
                    return;
                }

                attempts++;

                if (attempts >= 20) {
                    setStatus("Pending");
                    return;
                }

                setStatus("Pending");

                timeoutId = setTimeout(checkPayment, 3000);

            } catch (err) {
                if (!active) return;

                console.error("MAYA PAYMENT STATUS ERROR:", err);

                setError(
                    err.message ||
                    "Unable to check your payment status."
                );

                setStatus("Error");
            }
        }

        checkPayment();

        return () => {
            active = false;
            clearTimeout(timeoutId);
        };
    }, [orderId]);

    const renderStatusIcon = () => {
        if (status === "Paid") {
            return <CheckCircle size={65} color="#22c55e" />;
        }

        if (status === "Failed") {
            return <XCircle size={65} color="#ef4444" />;
        }

        if (status === "Pending" || status === "Checking") {
            return <Clock size={65} color="#a855f7" />;
        }

        return <AlertCircle size={65} color="#f59e0b" />;
    };

    return (
        <main
            className="checkout-page"
            style={{
                minHeight: "75vh",
                background: "#08070d",
                color: "#ffffff"
            }}
        >
            <div className="checkout-heading">
                <p>STWELVE COLLECTION</p>
                <h1>PAYMENT RESULT</h1>
            </div>

            <section
                style={{
                    maxWidth: "600px",
                    minHeight: "300px",
                    margin: "40px auto",
                    padding: "40px 25px",
                    textAlign: "center",
                    background: "#ffffff",
                    color: "#08070d",
                    borderRadius: "16px",
                    boxShadow: "0 10px 40px rgba(168, 85, 247, 0.15)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "16px"
                }}
            >
                {renderStatusIcon()}

                {status === "Checking" && (
                    <>
                        <h2>Checking Your Payment...</h2>
                        <p>
                            Please wait while we verify your Maya payment.
                        </p>
                    </>
                )}

                {status === "Pending" && (
                    <>
                        <h2>Payment Is Being Verified</h2>
                        <p>
                            Your payment has not been confirmed yet.
                            We are waiting for Maya's payment confirmation.
                        </p>
                        <p>
                            Please do not place the same order again.
                        </p>
                    </>
                )}

                {status === "Paid" && (
                    <>
                        <h2 style={{ color: "#16a34a" }}>
                            Payment Successful!
                        </h2>

                        <p>
                            Your Maya payment has been confirmed.
                        </p>

                        {order?.orderNumber && (
                            <p>
                                Order Number:{" "}
                                <strong>{order.orderNumber}</strong>
                            </p>
                        )}

                        <Link
                            to="/my-orders"
                            style={buttonStyle}
                        >
                            VIEW MY ORDERS
                        </Link>
                    </>
                )}

                {status === "Failed" && (
                    <>
                        <h2 style={{ color: "#dc2626" }}>
                            Payment Not Completed
                        </h2>

                        <p>
                            Your Maya payment was cancelled, expired,
                            or unsuccessful.
                        </p>

                        <Link
                            to="/cart"
                            style={buttonStyle}
                        >
                            RETURN TO CART
                        </Link>
                    </>
                )}

                {status === "Unavailable" && (
                    <>
                        <h2>Order Reference Unavailable</h2>
                        <p>{error}</p>

                        <Link
                            to="/my-orders"
                            style={buttonStyle}
                        >
                            VIEW MY ORDERS
                        </Link>
                    </>
                )}

                {status === "Error" && (
                    <>
                        <h2 style={{ color: "#dc2626" }}>
                            Unable to Verify Payment
                        </h2>

                        <p>{error}</p>

                        <p>
                            Your payment status has not been confirmed.
                            Please check your orders before trying again.
                        </p>

                        <Link
                            to="/my-orders"
                            style={buttonStyle}
                        >
                            VIEW MY ORDERS
                        </Link>
                    </>
                )}

                <Link
                    to="/"
                    style={{
                        marginTop: "10px",
                        color: "#873cff",
                        textDecoration: "none",
                        fontWeight: "600"
                    }}
                >
                    BACK TO HOME
                </Link>
            </section>
        </main>
    );
}

const buttonStyle = {
    display: "inline-block",
    padding: "14px 25px",
    marginTop: "10px",
    borderRadius: "8px",
    background: "linear-gradient(90deg, #873cff, #bd48ef, #ed69ca)",
    color: "#ffffff",
    textDecoration: "none",
    fontWeight: "700",
    letterSpacing: "1px"
};

export default PaymentResult;
