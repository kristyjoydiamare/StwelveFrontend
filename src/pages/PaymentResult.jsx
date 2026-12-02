import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    ShoppingBag,
    Package,
    MapPin,
    CreditCard,
    Receipt,
    ArrowRight,
    RefreshCw
} from "lucide-react";

import { getMayaPaymentStatus } from "../services/api";
import "./PaymentResult.css";

function PaymentResult() {
    const [searchParams] = useSearchParams();

    const [status, setStatus] = useState("Checking");
    const [order, setOrder] = useState(null);
    const [payment, setPayment] = useState(null);
    const [error, setError] = useState("");

    const orderId =
        searchParams.get("orderId") ||
        sessionStorage.getItem("pendingMayaOrderId");

    useEffect(() => {
        if (!orderId) {
            setStatus("Invalid");
            setError("No order information was found.");
            return;
        }

        let active = true;
        let timer;
        let checking = false;

        const checkPayment = async () => {
            if (checking || !active) return;

            checking = true;

            try {
                const result = await getMayaPaymentStatus(orderId);

                if (!active) return;

                const orderData = result?.order;
                const paymentData = result?.payment;

                if (!orderData) {
                    throw new Error("Order information is unavailable.");
                }

                setOrder(orderData);
                setPayment(paymentData || {});

                const paymentStatus = String(
                    paymentData?.status ||
                    orderData?.paymentStatus ||
                    paymentData?.checkoutStatus ||
                    "Pending"
                ).toLowerCase();

                if (
                    ["paid", "completed", "success", "successful", "succeeded"].includes(
                        paymentStatus
                    )
                ) {
                    setStatus("Success");
                    sessionStorage.removeItem("pendingMayaOrderId");
                    return;
                }

                if (
                    ["failed", "cancelled", "canceled", "expired", "declined"].includes(
                        paymentStatus
                    )
                ) {
                    setStatus("Failed");
                    return;
                }

                setStatus("Pending");

            } catch (err) {
                if (active) {
                    setError(err.message || "Unable to retrieve payment details.");
                    setStatus("Pending");
                }
            } finally {
                checking = false;

                if (
                    active &&
                    !["Success", "Failed", "Invalid"].includes(status)
                ) {
                    timer = setTimeout(checkPayment, 3000);
                }
            }
        };

        checkPayment();

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [orderId]);

    const formatCurrency = (amount) =>
        `₱${Number(amount || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-PH", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const getProductImage = (product) => {
        const image =
            product?.images?.[0] ||
            product?.image ||
            product?.imageUrl;

        if (!image) return null;

        if (image.startsWith("http")) return image;

        const serverUrl =
            import.meta.env.VITE_SERVER_URL ||
            "http://localhost:5000";

        return `${serverUrl.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
    };

    const isSuccess = status === "Success";
    const isFailed = status === "Failed";
    const isPending = status === "Pending";
    const isInvalid = status === "Invalid";

    return (
        <div className="payment-result-page">
            <div className="payment-result-glow glow-purple"></div>
            <div className="payment-result-glow glow-cyan"></div>

            <div className="payment-result-container">

                {/* BRAND */}
                <Link to="/" className="payment-brand">
                    STWELVE <span>COLLECTION</span>
                </Link>

                {/* STATUS */}
                <div className={`payment-status-card ${
                    isSuccess ? "success" :
                    isFailed || isInvalid ? "failed" : "pending"
                }`}>
                    <div className="payment-status-icon">
                        {isSuccess && <CheckCircle size={42} />}
                        {(isFailed || isInvalid) && <XCircle size={42} />}
                        {isPending && <Clock size={42} />}
                        {status === "Checking" && <RefreshCw size={42} className="spin" />}
                    </div>

                    <div className="payment-status-label">
                        {isSuccess ? "PAYMENT SUCCESSFUL" :
                            isFailed ? "PAYMENT FAILED" :
                                isInvalid ? "INVALID ORDER" :
                                    status === "Checking" ? "VERIFYING PAYMENT" :
                                        "PAYMENT PROCESSING"}
                    </div>

                    <h1>
                        {isSuccess ? "Thank You!" :
                            isFailed ? "Payment Unsuccessful" :
                                isInvalid ? "Order Not Found" :
                                    status === "Checking" ? "Please Wait" :
                                        "Confirming Your Payment"}
                    </h1>

                    <p>
                        {isSuccess
                            ? "Your payment has been verified. Your order is now confirmed."
                            : isFailed
                                ? "Your payment could not be completed. Please check your order details."
                                : isInvalid
                                    ? error || "We could not find your order."
                                    : "We're checking your payment with Maya. This page will update automatically."}
                    </p>

                    {isPending && (
                        <div className="payment-loading-bar">
                            <span></span>
                        </div>
                    )}
                </div>

                {/* ORDER RECEIPT */}
                {order && (
                    <div className="payment-receipt">

                        <div className="receipt-heading">
                            <div>
                                <span className="receipt-overline">ORDER RECEIPT</span>
                                <h2>Order Details</h2>
                            </div>

                            <Receipt size={28} />
                        </div>

                        <div className="receipt-order-number">
                            <span>ORDER NUMBER</span>
                            <strong>{order.orderNumber || "N/A"}</strong>
                        </div>

                        {/* PRODUCTS */}
                        <div className="receipt-section">
                            <h3>
                                <Package size={18} />
                                Purchased Items
                            </h3>

                            <div className="receipt-products">
                                {order.items?.map((item, index) => {
                                    const product = item.product || {};
                                    const image = getProductImage(product);

                                    return (
                                        <div
                                            className="receipt-product"
                                            key={item._id || index}
                                        >
                                            <div className="receipt-product-image">
                                                {image ? (
                                                    <img
                                                        src={image}
                                                        alt={item.productName || product.name || "Product"}
                                                    />
                                                ) : (
                                                    <ShoppingBag size={25} />
                                                )}
                                            </div>

                                            <div className="receipt-product-info">
                                                <strong>
                                                    {item.productName || product.name || "Product"}
                                                </strong>

                                                <span>
                                                    {item.size && `Size: ${item.size}`}
                                                    {item.size && item.color && " • "}
                                                    {item.color && `Color: ${item.color}`}
                                                </span>

                                                <span>
                                                    Quantity: {item.quantity}
                                                </span>
                                            </div>

                                            <strong className="receipt-product-price">
                                                {formatCurrency(item.subtotal ?? item.price * item.quantity)}
                                            </strong>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* SHIPPING */}
                        <div className="receipt-section">
                            <h3>
                                <MapPin size={18} />
                                Shipping Information
                            </h3>

                            <div className="receipt-shipping">
                                <strong>
                                    {order.shippingAddress?.fullName || "N/A"}
                                </strong>

                                <span>{order.shippingAddress?.phone || "N/A"}</span>
                                <span>{order.shippingAddress?.address || "N/A"}</span>

                                <span>
                                    {order.shippingAddress?.city || ""}
                                    {order.shippingAddress?.postalCode &&
                                        `, ${order.shippingAddress.postalCode}`}
                                </span>
                            </div>
                        </div>

                        {/* PAYMENT */}
                        <div className="receipt-section">
                            <h3>
                                <CreditCard size={18} />
                                Payment Information
                            </h3>

                            <div className="receipt-info-row">
                                <span>Payment Method</span>
                                <strong>Maya</strong>
                            </div>

                            <div className="receipt-info-row">
                                <span>Payment Status</span>
                                <strong className={isSuccess ? "paid-text" : "pending-text"}>
                                    {order.paymentStatus || "Pending"}
                                </strong>
                            </div>

                            <div className="receipt-info-row">
                                <span>Order Status</span>
                                <strong>{order.orderStatus || "Pending"}</strong>
                            </div>

                            <div className="receipt-info-row">
                                <span>Payment Date</span>
                                <strong>{formatDate(payment?.paymentDate)}</strong>
                            </div>

                            <div className="receipt-info-row">
                                <span>Reference Number</span>
                                <strong className="receipt-reference">
                                    {payment?.requestReferenceNumber ||
                                        payment?.providerTransactionId ||
                                        payment?.checkoutId ||
                                        "Not available"}
                                </strong>
                            </div>
                        </div>

                        {/* TOTAL */}
                        <div className="receipt-total">
                            <div>
                                <span>Subtotal</span>
                                <strong>{formatCurrency(order.subtotalAmount)}</strong>
                            </div>

                            <div>
                                <span>Discount</span>
                                <strong className="discount-text">
                                    -{formatCurrency(order.discountAmount)}
                                </strong>
                            </div>

                            <div className="receipt-grand-total">
                                <span>Total Paid</span>
                                <strong>{formatCurrency(order.totalAmount)}</strong>
                            </div>
                        </div>

                        {isSuccess && (
                            <div className="receipt-confirmation">
                                <CheckCircle size={18} />
                                Your payment has been successfully confirmed.
                            </div>
                        )}
                    </div>
                )}

                {/* ACTIONS */}
                <div className="payment-result-actions">
                    {isSuccess && (
                        <Link to="/my-orders" className="payment-primary-button">
                            View My Orders <ArrowRight size={18} />
                        </Link>
                    )}

                    {(isFailed || isInvalid) && (
                        <Link to="/my-orders" className="payment-primary-button">
                            View My Orders <ArrowRight size={18} />
                        </Link>
                    )}

                    <Link to="/shop" className="payment-secondary-button">
                        <ShoppingBag size={18} />
                        Continue Shopping
                    </Link>
                </div>

                {isPending && (
                    <div className="payment-result-note">
                        <AlertCircle size={15} />
                        Please do not close this page while payment is being verified.
                    </div>
                )}

                {error && isPending && (
                    <p className="payment-error-message">{error}</p>
                )}

                <div className="payment-footer">
                    © {new Date().getFullYear()} STWELVE COLLECTION. ALL RIGHTS RESERVED.
                </div>
            </div>
        </div>
    );
}

export default PaymentResult;
