import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    CheckCircle,
    Clock,
    AlertCircle,
    ShoppingBag,
    Package,
    MapPin,
    CreditCard,
    Receipt,
    ArrowLeft
} from "lucide-react";
import { getMayaPaymentStatus } from "../services/api";

function PaymentResult() {
    const [searchParams] = useSearchParams();

    const [status, setStatus] = useState("checking");
    const [order, setOrder] = useState(null);
    const [payment, setPayment] = useState(null);
    const [error, setError] = useState("");

    const orderId =
        searchParams.get("orderId") ||
        sessionStorage.getItem("pendingMayaOrderId");

    useEffect(() => {
        if (!orderId) {
            setStatus("error");
            setError("Order ID is missing. Please check your order history.");
            return;
        }

        let cancelled = false;
        let timeoutId;

        const checkPayment = async () => {
            try {
                const response = await getMayaPaymentStatus(orderId);

                if (cancelled) return;

                const result = response?.data || response;
                const orderData =
                    result?.order ||
                    result?.data?.order ||
                    result?.data ||
                    null;

                const paymentData =
                    result?.payment ||
                    result?.data?.payment ||
                    {};

                if (!orderData) {
                    throw new Error("Order details could not be retrieved.");
                }

                setOrder(orderData);
                setPayment(paymentData);

                const paymentStatus = String(
                    paymentData.status ||
                    orderData.paymentStatus ||
                    paymentData.checkoutStatus ||
                    ""
                ).toLowerCase();

                const isPaid = [
                    "paid",
                    "completed",
                    "success",
                    "successful",
                    "succeeded"
                ].includes(paymentStatus);

                const isFailed = [
                    "failed",
                    "cancelled",
                    "canceled",
                    "expired",
                    "declined"
                ].includes(paymentStatus);

                if (isPaid) {
                    setStatus("paid");
                    sessionStorage.removeItem("pendingMayaOrderId");
                    return;
                }

                if (isFailed) {
                    setStatus("failed");
                    return;
                }

                setStatus("pending");

                // Check again while Maya payment is still pending.
                timeoutId = setTimeout(checkPayment, 3000);

            } catch (err) {
                if (cancelled) return;

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to verify your Maya payment."
                );

                setStatus("error");
            }
        };

        checkPayment();

        return () => {
            cancelled = true;
            clearTimeout(timeoutId);
        };
    }, [orderId]);

    const formatPrice = (amount) =>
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

    const getProductName = (item) =>
        item.product?.name ||
        item.productName ||
        item.name ||
        "Product";

    const getItemPrice = (item) =>
        item.price || item.unitPrice || 0;

    const getItemImage = (item) =>
        item.product?.image ||
        item.product?.images?.[0]?.url ||
        item.image ||
        "";

    return (
        <div className="min-h-screen bg-[#08070d] text-white px-4 py-10">

            <div className="max-w-3xl mx-auto">

                {status === "checking" && (
                    <div className="text-center py-20">
                        <Clock className="w-14 h-14 text-purple-400 mx-auto mb-5 animate-pulse" />
                        <h1 className="text-2xl font-bold">
                            VERIFYING PAYMENT
                        </h1>
                        <p className="text-gray-400 mt-2">
                            Please wait while we confirm your Maya payment.
                        </p>
                    </div>
                )}

                {status === "pending" && (
                    <div className="text-center py-12">
                        <Clock className="w-14 h-14 text-yellow-400 mx-auto mb-5" />
                        <h1 className="text-2xl font-bold">
                            PAYMENT PROCESSING
                        </h1>
                        <p className="text-gray-400 mt-2">
                            Your payment is not yet confirmed. We are checking
                            its status.
                        </p>
                    </div>
                )}

                {status === "error" && (
                    <div className="text-center py-16">
                        <AlertCircle className="w-14 h-14 text-red-400 mx-auto mb-5" />
                        <h1 className="text-2xl font-bold">
                            UNABLE TO VERIFY PAYMENT
                        </h1>
                        <p className="text-gray-400 mt-3">
                            {error}
                        </p>

                        <Link
                            to="/my-orders"
                            className="inline-block mt-6 bg-purple-600 px-6 py-3 rounded-xl font-semibold"
                        >
                            View My Orders
                        </Link>
                    </div>
                )}

                {status === "failed" && (
                    <div className="text-center py-16">
                        <AlertCircle className="w-14 h-14 text-red-400 mx-auto mb-5" />
                        <h1 className="text-2xl font-bold">
                            PAYMENT FAILED
                        </h1>
                        <p className="text-gray-400 mt-3">
                            Your Maya payment was not completed.
                        </p>

                        <Link
                            to="/my-orders"
                            className="inline-block mt-6 bg-purple-600 px-6 py-3 rounded-xl font-semibold"
                        >
                            View My Orders
                        </Link>
                    </div>
                )}

                {status === "paid" && order && (
                    <>
                        <div className="text-center mb-8">
                            <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-4" />

                            <h1 className="text-3xl font-bold text-green-400">
                                PAYMENT SUCCESSFUL!
                            </h1>

                            <p className="text-gray-400 mt-2">
                                Your Maya payment has been confirmed.
                            </p>

                            <div className="inline-flex items-center gap-2 mt-5 bg-green-500/10 border border-green-500/30 text-green-400 px-5 py-2 rounded-full">
                                <CheckCircle size={17} />
                                <span className="font-bold">PAID</span>
                            </div>
                        </div>

                        <div className="bg-[#151020] border border-purple-500/20 rounded-2xl p-5 mb-5">

                            <div className="flex justify-between items-center mb-4">
                                <h2 className="font-bold text-lg flex items-center gap-2">
                                    <Receipt size={20} />
                                    Order Details
                                </h2>

                                <span className="text-green-400 text-sm font-bold">
                                    PAID
                                </span>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-gray-400">
                                        Order Number
                                    </span>
                                    <span className="font-semibold text-right">
                                        {order.orderNumber || order.id || order._id}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Order Status
                                    </span>
                                    <span>{order.orderStatus || "Confirmed"}</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Payment Method
                                    </span>
                                    <span>Maya</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Payment Date
                                    </span>
                                    <span className="text-right">
                                        {formatDate(
                                            payment.paymentDate || order.createdAt
                                        )}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-gray-400">
                                        Maya Reference
                                    </span>
                                    <span className="text-right break-all">
                                        {payment.requestReferenceNumber ||
                                            payment.providerTransactionId ||
                                            payment.checkoutId ||
                                            "Not available"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#151020] border border-purple-500/20 rounded-2xl p-5 mb-5">

                            <h2 className="font-bold text-lg flex items-center gap-2 mb-4">
                                <Package size={20} />
                                Purchased Items
                            </h2>

                            <div className="space-y-4">
                                {order.items?.map((item, index) => (
                                    <div
                                        key={item._id || index}
                                        className="flex gap-4 border-b border-white/10 pb-4"
                                    >
                                        {getItemImage(item) && (
                                            <img
                                                src={getItemImage(item)}
                                                alt={getProductName(item)}
                                                className="w-20 h-20 object-cover rounded-lg bg-white/5"
                                            />
                                        )}

                                        <div className="flex-1">
                                            <h3 className="font-semibold">
                                                {getProductName(item)}
                                            </h3>

                                            <p className="text-sm text-gray-400 mt-1">
                                                Quantity: {item.quantity || 1}
                                            </p>

                                            <p className="text-sm text-gray-400">
                                                Size: {item.size || item.variation?.size || "N/A"}
                                            </p>

                                            <p className="text-sm text-gray-400">
                                                Color: {item.color || item.variation?.color || "N/A"}
                                            </p>
                                        </div>

                                        <p className="font-semibold text-purple-300">
                                            {formatPrice(
                                                getItemPrice(item) * (item.quantity || 1)
                                            )}
                                        </p>
                                    </div>
                                ))}

                                {!order.items?.length && (
                                    <p className="text-gray-400 text-sm">
                                        Order items are not available in this response.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="bg-[#151020] border border-purple-500/20 rounded-2xl p-5 mb-5">
                            <h2 className="font-bold text-lg flex items-center gap-2 mb-4">
                                <MapPin size={20} />
                                Shipping Address
                            </h2>

                            <p className="font-semibold">
                                {order.shippingAddress?.fullName || "Customer"}
                            </p>

                            <p className="text-gray-400 text-sm mt-1">
                                {order.shippingAddress?.phone}
                            </p>

                            <p className="text-gray-400 text-sm mt-1">
                                {order.shippingAddress?.address}
                            </p>

                            <p className="text-gray-400 text-sm">
                                {order.shippingAddress?.city}{" "}
                                {order.shippingAddress?.postalCode}
                            </p>
                        </div>

                        <div className="bg-[#151020] border border-purple-500/20 rounded-2xl p-5 mb-6">
                            <h2 className="font-bold text-lg flex items-center gap-2 mb-4">
                                <CreditCard size={20} />
                                Payment Summary
                            </h2>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Subtotal
                                    </span>
                                    <span>
                                        {formatPrice(order.subtotalAmount)}
                                    </span>
                                </div>

                                {Number(order.discountAmount) > 0 && (
                                    <div className="flex justify-between text-green-400">
                                        <span>Discount</span>
                                        <span>
                                            -{formatPrice(order.discountAmount)}
                                        </span>
                                    </div>
                                )}

                                <div className="border-t border-white/10 pt-3 flex justify-between">
                                    <span className="font-bold text-lg">
                                        Total Paid
                                    </span>
                                    <span className="font-bold text-xl text-green-400">
                                        {formatPrice(
                                            payment.amount ?? order.totalAmount
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <Link
                                to="/my-orders"
                                className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 rounded-xl py-3 font-semibold"
                            >
                                <ShoppingBag size={18} />
                                View My Orders
                            </Link>

                            <Link
                                to="/shop"
                                className="flex-1 flex items-center justify-center gap-2 border border-purple-500/40 hover:bg-purple-500/10 rounded-xl py-3 font-semibold"
                            >
                                <ArrowLeft size={18} />
                                Continue Shopping
                            </Link>
                        </div>
                    </>
                )}

            </div>
        </div>
    );
}

export default PaymentResult;
