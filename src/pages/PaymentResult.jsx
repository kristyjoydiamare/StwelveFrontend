
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
                    data.order ||
                    data.data?.order ||
                    data;

                const paymentData =
                    data.payment ||
                    data.data?.payment ||
                    {};

                setOrder(orderData);

                const paymentStatus = String(
                    orderData.paymentStatus ||
                    paymentData.status ||
                    data.paymentStatus ||
                    ""
                ).toLowerCase();

                const checkoutStatus = String(
                    paymentData.checkoutStatus ||
                    orderData.checkoutStatus ||
                    ""
                ).toLowerCase();

                if (
                    paymentStatus === "paid" ||
                    checkoutStatus === "paid"
                ) {
                    setStatus("Paid");

                    localStorage.removeItem("cart");
                    window.dispatchEvent(new Event("cartUpdated"));
                    sessionStorage.removeItem("pendingMayaOrderId");

                    return;
                }

                if (
                    paymentStatus === "failed" ||
                    checkoutStatus === "failed" ||
                    checkoutStatus === "cancelled" ||
                    checkoutStatus === "expired"
                ) {
                    setStatus("Failed");
                    sessionStorage.removeItem("pendingMayaOrderId");
                    return;
                }

                setStatus("Pending");

                // Check again in 3 seconds while payment is pending.
                timeoutId = setTimeout(checkPayment, 3000);

            } catch (err) {
                if (!active) return;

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

    return (
        <main className="checkout-page">
            <div className="checkout-heading">
                <p>STWELVE COLLECTION</p>
                <h1>PAYMENT RESULT</h1>
            </div>

            <section
                style={{
                    maxWidth: "600px",
                    margin: "40px auto",
                    padding: "35px 25px",
                    textAlign: "center",
                    background: "#fff",
                    borderRadius: "12px"
                }}
            >
                {status === "Checking" && (
                    <>
                        <h2>Checking Your Payment...</h2>
                        <p>Please wait while we verify your Maya payment.</p>
                    </>
                )}

                {status === "Pending" && (
                    <>
                        <h2>Payment Is Being Verified</h2>
                        <p>
                            Your payment is not confirmed yet.
                            Please wait while we receive confirmation from Maya.
                        </p>
                        <p>Please do not place the order again.</p>
                    </>
                )}

                {status === "Paid" && (
                    <>
                        <h2>Payment Successful!</h2>
                        <p>Your Maya payment has been confirmed.</p>

                        {order?.orderNumber && (
                            <p>
                                Order Number: <strong>{order.orderNumber}</strong>
                            </p>
                        )}

                        <Link to="/my-orders">
                            VIEW MY ORDERS
                        </Link>
                    </>
                )}

                {status === "Failed" && (
                    <>
                        <h2>Payment Not Completed</h2>
                        <p>
                            Your Maya payment was cancelled, expired, or failed.
                        </p>
                        <p>
                            You can return to your cart and try again.
                        </p>

                        <Link to="/cart">
                            RETURN TO CART
                        </Link>
                    </>
                )}

                {status === "Unavailable" && (
                    <>
                        <h2>Order Reference Unavailable</h2>
                        <p>{error}</p>
                        <Link to="/my-orders">VIEW MY ORDERS</Link>
                    </>
                )}

                {status === "Error" && (
                    <>
                        <h2>Unable to Verify Payment</h2>
                        <p>{error}</p>
                        <p>
                            Your payment status has not been confirmed.
                            Please check your orders before trying again.
                        </p>
                        <Link to="/my-orders">VIEW MY ORDERS</Link>
                    </>
                )}
            </section>
        </main>
    );
}

export default PaymentResult;
