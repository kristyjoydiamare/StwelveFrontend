
import { Link, useLocation } from "react-router-dom";
import "./OrderSuccess.css";

function OrderSuccess() {
    const location = useLocation();
    const order = location.state?.order;

    return (
        <main className="order-success-page">
            <div className="order-success-content">
                <div className="order-success-check">✓</div>

                <p className="order-success-brand">STWELVE COLLECTION</p>
                <h1>ORDER PLACED!</h1>

                <p>
                    Thank you for shopping with us. Your order has been
                    successfully submitted.
                </p>

                {order?.orderNumber && (
                    <div className="order-success-number">
                        <span>ORDER NUMBER</span>
                        <strong>{order.orderNumber}</strong>
                    </div>
                )}

                <Link to="/my-orders" className="order-success-button">
                    VIEW MY ORDERS
                </Link>

                <Link to="/shop" className="order-success-link">
                    Continue Shopping
                </Link>
            </div>
        </main>
    );
}

export default OrderSuccess;
