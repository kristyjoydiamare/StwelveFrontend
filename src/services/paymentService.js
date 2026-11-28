
const Payment = require("../models/Payment");

// Create a payment record
exports.createPayment = async (paymentData) => {
    const payment = await Payment.create({
        order: paymentData.order,
        customer: paymentData.customer,
        paymentMethod: paymentData.paymentMethod,
        amount: paymentData.amount,
        transactionReference: paymentData.transactionReference || "",
        status: paymentData.status || "Pending",
        notes: paymentData.notes || ""
    });

    return payment;
};

// Get payment using order ID
exports.getPaymentByOrder = async (orderId) => {
    return await Payment.findOne({
        order: orderId
    })
        .populate("order")
        .populate("customer", "name email");
};

// Get all payments
exports.getAllPayments = async () => {
    return await Payment.find()
        .populate("order")
        .populate("customer", "name email")
        .sort({ createdAt: -1 });
};

// Update payment status
exports.updatePaymentStatus = async (
    paymentId,
    status,
    transactionReference = ""
) => {
    const allowedStatuses = [
        "Pending",
        "Paid",
        "Failed",
        "Refunded"
    ];

    if (!allowedStatuses.includes(status)) {
        throw new Error("Invalid payment status.");
    }

    const payment = await Payment.findById(paymentId);

    if (!payment) {
        throw new Error("Payment record not found.");
    }

    payment.status = status;

    if (transactionReference) {
        payment.transactionReference = transactionReference;
    }

    if (status === "Paid") {
        payment.paymentDate = new Date();
    }

    await payment.save();

    return payment;
};

// Delete payment record
exports.deletePayment = async (paymentId) => {
    const payment = await Payment.findByIdAndDelete(paymentId);

    if (!payment) {
        throw new Error("Payment record not found.");
    }

    return payment;
};
