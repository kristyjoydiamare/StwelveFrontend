
import { useEffect, useMemo, useState } from "react";
import { getProducts, getImageUrl } from "../services/api";
import { useCart } from "../context/CartContext";
import "./Shop.css";

const productTypes = ["All", "Tops", "Shorts", "Footwear"];
const PRODUCT_CACHE_KEY = "stwelve_cached_products";

// LOAD SAVED PRODUCTS
function loadCachedProducts() {
    try {
        const savedProducts = JSON.parse(
            localStorage.getItem(PRODUCT_CACHE_KEY) || "[]"
        );

        return Array.isArray(savedProducts) ? savedProducts : [];
    } catch (error) {
        console.error("Unable to load cached products:", error);
        return [];
    }
}

// SAVE PRODUCTS FOR OFFLINE BROWSING
function saveCachedProducts(products) {
    try {
        localStorage.setItem(
            PRODUCT_CACHE_KEY,
            JSON.stringify(products)
        );
    } catch (error) {
        console.error("Unable to save cached products:", error);
    }
}

function Shop() {
    const { addToCart } = useCart();

    const [products, setProducts] = useState(loadCachedProducts);
    const [search, setSearch] = useState("");
    const [selectedType, setSelectedType] = useState("All");
    const [selections, setSelections] = useState({});
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(
        () => loadCachedProducts().length === 0
    );
    const [isOffline, setIsOffline] = useState(
        () => !navigator.onLine
    );

    // MONITOR INTERNET CONNECTION
    useEffect(() => {
        function handleOnline() {
            setIsOffline(false);
        }

        function handleOffline() {
            setIsOffline(true);
            setMessage("You are offline. Showing saved products.");
        }

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    // LOAD PRODUCTS FROM API OR LOCAL CACHE
    useEffect(() => {
        let cancelled = false;

        async function loadProducts() {
            try {
                if (!navigator.onLine) {
                    throw new Error("You are currently offline.");
                }

                const data = await getProducts();
                const fetchedProducts = data.products || [];

                if (!Array.isArray(fetchedProducts)) {
                    throw new Error("Invalid product response.");
                }

                if (cancelled) return;

                setProducts(fetchedProducts);
                saveCachedProducts(fetchedProducts);
                setMessage("");
            } catch (error) {
                if (cancelled) return;

                const cachedProducts = loadCachedProducts();

                if (cachedProducts.length > 0) {
                    setProducts(cachedProducts);
                    setMessage(
                        "Unable to connect to the server. Showing saved products. Stock and prices may have changed."
                    );
                } else {
                    setMessage(
                        error.message || "Unable to load products."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            cancelled = true;
        };
    }, []);

    // SEARCH AND FILTER PRODUCTS
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch = (product.name || "")
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesType =
                selectedType === "All" ||
                product.productType === selectedType;

            return (
                matchesSearch &&
                matchesType &&
                product.status !== "Archived"
            );
        });
    }, [products, search, selectedType]);

    // GET ALL VARIATIONS, INCLUDING ZERO STOCK
    function getProductVariations(product) {
        return product.variations || [];
    }

    // UPDATE SIZE AND COLOR SELECTION
    function updateSelection(productId, field, value) {
        setSelections((previous) => {
            const current = previous[productId] || {};

            if (field === "size") {
                return {
                    ...previous,
                    [productId]: {
                        size: value,
                        color: ""
                    }
                };
            }

            return {
                ...previous,
                [productId]: {
                    ...current,
                    [field]: value
                }
            };
        });
    }

    // ADD PRODUCT TO CART
    function handleAddToCart(product) {
        const selection = selections[product._id] || {};

        if (!selection.size || !selection.color) {
            setMessage("Please select a size and color first.");
            return;
        }

        const variation = getProductVariations(product).find(
            (item) =>
                item.size === selection.size &&
                item.color === selection.color
        );

        if (!variation) {
            setMessage(
                "This size and color combination is unavailable."
            );
            return;
        }

        if (Number(variation.stock) <= 0) {
            setMessage("This item is currently out of stock.");
            return;
        }

        const result = addToCart(product, variation);

        setMessage(result.message);
    }

    // LOADING STATE
    if (loading) {
        return (
            <div className="shop-message">
                Loading products...
            </div>
        );
    }

    return (
        <main className="shop-page">

            {/* SHOP HEADING */}
            <section className="shop-heading">
                <p className="shop-eyebrow">
                    STWELVE COLLECTION
                </p>

                <h1>THE COLLECTION</h1>

                <p>
                    Discover your next everyday essential.
                </p>
            </section>

            {/* SEARCH AND FILTERS */}
            <section className="shop-controls">
                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="shop-filters">
                    {productTypes.map((type) => (
                        <button
                            key={type}
                            className={
                                selectedType === type ? "active" : ""
                            }
                            onClick={() => setSelectedType(type)}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </section>

            {/* OFFLINE STATUS */}
            {isOffline && (
                <div className="shop-notice">
                    You are offline. Showing saved products.
                </div>
            )}

            {/* NOTIFICATION MESSAGE */}
            {message && (
                <div className="shop-notice">
                    {message}

                    <button onClick={() => setMessage("")}>
                        ×
                    </button>
                </div>
            )}

            {/* PRODUCT DISPLAY */}
            {filteredProducts.length === 0 ? (
                <div className="shop-message">
                    {products.length === 0
                        ? "No products available. Connect to the internet to load products."
                        : "No products found."}
                </div>
            ) : (
                <section className="shop-product-grid">

                    {filteredProducts.map((product) => {
                        const selection =
                            selections[product._id] || {};

                        const image = product.images?.[0];

                        const variations =
                            getProductVariations(product);

                        const availableSizes = [
                            ...new Set(
                                variations.map(
                                    (variation) => variation.size
                                )
                            )
                        ];

                        const availableColors = [
                            ...new Set(
                                variations
                                    .filter(
                                        (variation) =>
                                            variation.size === selection.size
                                    )
                                    .map(
                                        (variation) => variation.color
                                    )
                            )
                        ];

                        // GET STOCK FOR SELECTED SIZE AND COLOR
                        const selectedVariation =
                            variations.find(
                                (variation) =>
                                    variation.size === selection.size &&
                                    variation.color === selection.color
                            );

                        const selectedStock = selectedVariation
                            ? Number(selectedVariation.stock)
                            : null;

                        return (
                            <article
                                className="shop-product-card"
                                key={product._id}
                            >

                                {/* PRODUCT IMAGE */}
                                <div className="shop-product-image">
                                    {image ? (
                                        <img
                                            src={getImageUrl(image)}
                                            alt={product.name}
                                        />
                                    ) : (
                                        <div className="no-product-image">
                                            STWELVE
                                        </div>
                                    )}
                                </div>

                                {/* PRODUCT DETAILS */}
                                <div className="shop-product-details">

                                    <p className="shop-product-type">
                                        {product.productType}
                                    </p>

                                    <h3>{product.name}</h3>

                                    <p className="shop-product-price">
                                        ₱{Number(
                                            product.price
                                        ).toLocaleString("en-PH", {
                                            minimumFractionDigits: 2
                                        })}
                                    </p>

                                    {/* SIZE AND COLOR SELECTION */}
                                    {variations.length === 0 ? (
                                        <p className="shop-stock-unavailable">
                                            OUT OF STOCK
                                        </p>
                                    ) : (
                                        <>
                                            {/* SIZE SELECTION */}
                                            <div className="shop-selection">
                                                <label>Size</label>

                                                <select
                                                    value={selection.size || ""}
                                                    onChange={(e) =>
                                                        updateSelection(
                                                            product._id,
                                                            "size",
                                                            e.target.value
                                                        )
                                                    }
                                                >
                                                    <option value="">
                                                        Select size
                                                    </option>

                                                    {availableSizes.map(
                                                        (size) => (
                                                            <option
                                                                key={size}
                                                                value={size}
                                                            >
                                                                {size}
                                                            </option>
                                                        )
                                                    )}
                                                </select>
                                            </div>

                                            {/* COLOR SELECTION */}
                                            <div className="shop-selection">
                                                <label>Color</label>

                                                <select
                                                    value={selection.color || ""}
                                                    onChange={(e) =>
                                                        updateSelection(
                                                            product._id,
                                                            "color",
                                                            e.target.value
                                                        )
                                                    }
                                                    disabled={!selection.size}
                                                >
                                                    <option value="">
                                                        Select color
                                                    </option>

                                                    {availableColors.map(
                                                        (color) => (
                                                            <option
                                                                key={color}
                                                                value={color}
                                                            >
                                                                {color}
                                                            </option>
                                                        )
                                                    )}
                                                </select>
                                            </div>

                                            {/* AVAILABLE STOCK */}
                                            <p className="shop-stock-info">
                                                {selectedVariation
                                                    ? `Stock: ${selectedStock}`
                                                    : "Select a size and color"}
                                            </p>

                                            {/* ADD TO CART */}
                                            <button
                                                className="shop-add-button"
                                                onClick={() =>
                                                    handleAddToCart(product)
                                                }
                                                disabled={
                                                    !selectedVariation ||
                                                    selectedStock <= 0
                                                }
                                            >
                                                {selectedVariation && selectedStock <= 0
                                                    ? "OUT OF STOCK"
                                                    : "ADD TO CART"}
                                            </button>
                                        </>
                                    )}
                                </div>
                            </article>
                        );
                    })}

                </section>
            )}
        </main>
    );
}

export default Shop;
