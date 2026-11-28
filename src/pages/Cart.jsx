
import { Link, useNavigate } from "react-router-dom";
import { getImageUrl } from "../services/api";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
    const navigate = useNavigate();

    const {
        cart,
        totalItems,
        subtotal,
        changeQuantity,
        removeItem,
        clearCart
    } = useCart();

    function getStockLimit(item) {
        const stock = Number(item.availableStock);

        if (!Number.isFinite(stock) || stock < 0) {
            return 0;
        }

        return Math.min(stock, 20);
    }

    function handleQuantityChange(index, amount) {
        const error = changeQuantity(index, amount);

        if (error) {
            alert(error);
        }
    }

    function handleClearCart() {
        if (
            window.confirm(
                "Are you sure you want to clear your shopping bag?"
            )
        ) {
            clearCart();
        }
    }

    const hasInvalidItems = cart.some(
        (item) =>
            !item.variationId ||
            !item.productId ||
            getStockLimit(item) < Number(item.quantity)
    );

    return (
        <main className="cart-page">
            <div className="cart-heading">
                <p>STWELVE COLLECTION</p>
                <h1>YOUR SHOPPING BAG</h1>
            </div>

            {cart.length === 0 ? (
                <div className="empty-cart">
                    <h2>Your bag is currently empty.</h2>
                    <p>Discover something you love.</p>

                    <Link to="/shop" className="cart-shop-button">
                        CONTINUE SHOPPING
                    </Link>
                </div>
            ) : (
                <div className="cart-layout">
                    <section className="cart-items">
                        <div className="cart-items-header">
                            <p>{totalItems} ITEM(S) IN YOUR BAG</p>

                            <button
                                className="cart-clear-button"
                                onClick={handleClearCart}
                            >
                                CLEAR BAG
                            </button>
                        </div>

                        {cart.map((item, index) => {
                            const stockLimit = getStockLimit(item);
                            const quantity = Number(item.quantity) || 1;

                            const lineTotal =
                                Number(item.price) * quantity;

                            return (
                                <article
                                    className="cart-item"
                                    key={
                                        item.variationId ||
                                        `${item.productId}-${item.size}-${item.color}`
                                    }
                                >
                                    <div className="cart-item-image">
                                        {item.image ? (
                                            <img
                                                src={getImageUrl(item.image)}
                                                alt={item.name}
                                            />
                                        ) : (
                                            <span>STWELVE</span>
                                        )}
                                    </div>

                                    <div className="cart-item-details">
                                        <h3>{item.name}</h3>

                                        <p>Size: {item.size}</p>
                                        <p>Color: {item.color}</p>

                                        <p className="cart-item-price">
                                            ₱{Number(item.price).toLocaleString(
                                                "en-PH",
                                                {
                                                    minimumFractionDigits: 2
                                                }
                                            )}
                                        </p>

                                        <p className="cart-stock">
                                            {stockLimit} piece(s) available
                                        </p>

                                        <div className="cart-quantity">
                                            <button
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        index,
                                                        -1
                                                    )
                                                }
                                                disabled={quantity <= 1}
                                            >
                                                −
                                            </button>

                                            <span>{quantity}</span>

                                            <button
                                                onClick={() =>
                                                    handleQuantityChange(
                                                        index,
                                                        1
                                                    )
                                                }
                                                disabled={
                                                    quantity >= stockLimit
                                                }
                                            >
                                                +
                                            </button>
                                        </div>

                                        <button
                                            className="cart-remove"
                                            onClick={() => removeItem(index)}
                                        >
                                            REMOVE
                                        </button>
                                    </div>

                                    <div className="cart-line-total">
                                        ₱{lineTotal.toLocaleString("en-PH", {
                                            minimumFractionDigits: 2
                                        })}
                                    </div>
                                </article>
                            );
                        })}
                    </section>

                    <aside className="cart-summary">
                        <h2>ORDER SUMMARY</h2>

                        <div className="cart-summary-row">
                            <span>Items</span>
                            <span>{totalItems}</span>
                        </div>

                        <div className="cart-summary-row">
                            <span>Subtotal</span>

                            <span>
                                ₱{subtotal.toLocaleString("en-PH", {
                                    minimumFractionDigits: 2
                                })}
                            </span>
                        </div>

                        <div className="cart-summary-row">
                            <span>Shipping</span>
                            <span>Calculated at checkout</span>
                        </div>

                        <div className="cart-summary-total">
                            <span>Total</span>

                            <strong>
                                ₱{subtotal.toLocaleString("en-PH", {
                                    minimumFractionDigits: 2
                                })}
                            </strong>
                        </div>

                        {hasInvalidItems && (
                            <p className="cart-warning">
                                Some cart items need to be updated. Please
                                remove them and add them again from the shop.
                            </p>
                        )}

                        <button
                            className="cart-checkout-button"
                            disabled={hasInvalidItems}
                            onClick={() => navigate("/checkout")}
                        >
                            PROCEED TO CHECKOUT
                        </button>

                        <Link to="/shop" className="cart-continue">
                            Continue Shopping
                        </Link>
                    </aside>
                </div>
            )}
        </main>
    );
}

export default Cart;
