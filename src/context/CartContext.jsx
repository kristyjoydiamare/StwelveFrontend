
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

// GET THE CURRENT CUSTOMER'S CART STORAGE KEY
function getCartKey(user) {
    if (!user) {
        return null;
    }

    const userId =
        user._id ||
        user.id ||
        user.email ||
        user.username;

    return userId ? `cart_${userId}` : null;
}

// LOAD A SPECIFIC CUSTOMER'S CART
function loadSavedCart(cartKey) {
    if (!cartKey) {
        return [];
    }

    try {
        const savedCart = JSON.parse(
            localStorage.getItem(cartKey) || "[]"
        );

        return Array.isArray(savedCart) ? savedCart : [];
    } catch (error) {
        console.error("Unable to load cart:", error);
        return [];
    }
}

export function CartProvider({ children }) {
    const { user, isAuthenticated } = useAuth();

    const cartKey = isAuthenticated
        ? getCartKey(user)
        : null;

    const [cart, setCart] = useState(
        () => loadSavedCart(cartKey)
    );

    // LOAD THE CART WHEN THE LOGGED-IN CUSTOMER CHANGES
    useEffect(() => {
        setCart(loadSavedCart(cartKey));
    }, [cartKey]);

    // SAVE CART FOR THE CURRENT CUSTOMER
    function saveCart(updatedCart) {
        if (!cartKey) {
            return;
        }

        localStorage.setItem(
            cartKey,
            JSON.stringify(updatedCart)
        );

        setCart(updatedCart);

        window.dispatchEvent(
            new Event("cartUpdated")
        );
    }

    // SYNCHRONIZE CART UPDATES
    useEffect(() => {
        function syncCart() {
            setCart(loadSavedCart(cartKey));
        }

        function syncOtherTab(event) {
            if (event.key === cartKey) {
                setCart(loadSavedCart(cartKey));
            }
        }

        window.addEventListener(
            "cartUpdated",
            syncCart
        );

        window.addEventListener(
            "storage",
            syncOtherTab
        );

        return () => {
            window.removeEventListener(
                "cartUpdated",
                syncCart
            );

            window.removeEventListener(
                "storage",
                syncOtherTab
            );
        };
    }, [cartKey]);

    // ADD A PRODUCT VARIATION
    function addToCart(product, variation) {
        if (!cartKey) {
            return {
                success: false,
                message: "Please log in to add products to your cart."
            };
        }

        if (!product || !variation) {
            return {
                success: false,
                message: "Please select a size and color first."
            };
        }

        const availableStock = Number(variation.stock);

        if (
            !Number.isFinite(availableStock) ||
            availableStock < 1
        ) {
            return {
                success: false,
                message: "This variation is out of stock."
            };
        }

        const updatedCart = [...cart];

        const existingIndex = updatedCart.findIndex(
            (item) =>
                item.productId === product._id &&
                item.variationId === variation._id
        );

        if (existingIndex >= 0) {
            const currentQuantity =
                Number(updatedCart[existingIndex].quantity) || 0;

            if (currentQuantity >= availableStock) {
                return {
                    success: false,
                    message: `Only ${availableStock} piece(s) available for this variation.`
                };
            }

            updatedCart[existingIndex] = {
                ...updatedCart[existingIndex],
                quantity: currentQuantity + 1,
                availableStock
            };
        } else {
            updatedCart.push({
                productId: product._id,
                variationId: variation._id,
                name: product.name,
                price: Number(product.price),
                image: product.images?.[0] || "",
                size: variation.size,
                color: variation.color,
                quantity: 1,
                availableStock
            });
        }

        saveCart(updatedCart);

        return {
            success: true,
            message: `${product.name} added to your cart!`
        };
    }

    // CHANGE ITEM QUANTITY
    function changeQuantity(index, amount) {
        const updatedCart = [...cart];

        if (!updatedCart[index]) {
            return "Cart item not found.";
        }

        const item = { ...updatedCart[index] };
        const stock = Number(item.availableStock);

        const stockLimit =
            Number.isFinite(stock) && stock >= 0
                ? Math.min(stock, 20)
                : 0;

        const newQuantity =
            Number(item.quantity) + amount;

        if (newQuantity < 1) {
            return null;
        }

        if (newQuantity > stockLimit) {
            return `Only ${stockLimit} piece(s) available.`;
        }

        item.quantity = newQuantity;
        updatedCart[index] = item;

        saveCart(updatedCart);

        return null;
    }

    // REMOVE ONE ITEM
    function removeItem(index) {
        const updatedCart = cart.filter(
            (_, i) => i !== index
        );

        saveCart(updatedCart);
    }

    // CLEAR CURRENT CUSTOMER'S CART
    function clearCart() {
        saveCart([]);
    }

    // CART TOTALS
    const totalItems = cart.reduce(
        (sum, item) =>
            sum + Number(item.quantity || 0),
        0
    );

    const subtotal = cart.reduce(
        (sum, item) =>
            sum +
            Number(item.price || 0) *
            Number(item.quantity || 0),
        0
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                totalItems,
                subtotal,
                addToCart,
                changeQuantity,
                removeItem,
                clearCart
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error(
            "useCart must be used inside CartProvider"
        );
    }

    return context;
}
