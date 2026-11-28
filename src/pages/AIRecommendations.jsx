
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPersonalizedRecommendations } from "../services/aiService";
import { getImageUrl } from "../services/api";
import "./AIRecommendations.css";

export default function AIRecommendations() {
    const [products, setProducts] = useState([]);
    const [basedOnOrders, setBasedOnOrders] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadRecommendations() {
        try {
            setLoading(true);
            setError("");

            const data = await getPersonalizedRecommendations();

            setProducts(data.recommendations || []);
            setBasedOnOrders(data.basedOnOrders || 0);
        } catch (err) {
            setError(err.message || "Unable to load your recommendations.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadRecommendations();
    }, []);

    return (
        <main className="ai-recommendations-page">

            <section className="ai-recommendations-hero">
                <span>✦ PERSONALIZED SHOPPING</span>

                <h1>Picked for You.</h1>

                <p>
                    Discover products based on your shopping activity
                    and the styles you love.
                </p>
            </section>

            <section className="ai-recommendations-content">

                <div className="ai-recommendations-heading">
                    <div>
                        <span>YOUR PERSONAL COLLECTION</span>
                        <h2>RECOMMENDED FOR YOU</h2>
                        <p>
                            {basedOnOrders > 0
                                ? `Your recommendations use your ${basedOnOrders} recent order${basedOnOrders === 1 ? "" : "s"}.`
                                : "Explore available products and start building your style."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadRecommendations}
                        disabled={loading}
                    >
                        {loading ? "LOADING..." : "↻ REFRESH"}
                    </button>
                </div>

                {loading ? (
                    <div className="ai-recommendations-message">
                        <div className="ai-loader"></div>
                        <h3>Finding your style...</h3>
                        <p>Preparing your personalized recommendations.</p>
                    </div>
                ) : error ? (
                    <div className="ai-recommendations-message">
                        <h3>Unable to load recommendations</h3>
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={loadRecommendations}
                        >
                            TRY AGAIN
                        </button>
                    </div>
                ) : products.length === 0 ? (
                    <div className="ai-recommendations-message">
                        <span className="ai-recommendations-empty-icon">✦</span>
                        <h3>No recommendations available yet.</h3>
                        <p>
                            Check back when more products are available,
                            or explore our collection.
                        </p>

                        <Link to="/shop">
                            EXPLORE SHOP ↗
                        </Link>
                    </div>
                ) : (
                    <div className="ai-recommendations-grid">
                        {products.map((product) => (
                            <article
                                className="ai-recommendation-card"
                                key={product._id}
                            >
                                <div className="ai-recommendation-image">
                                    {product.images?.[0] ? (
                                        <img
                                            src={getImageUrl(product.images[0])}
                                            alt={product.name}
                                        />
                                    ) : (
                                        <div className="ai-no-image">
                                            NO IMAGE
                                        </div>
                                    )}

                                    <span>AI PICK</span>
                                </div>

                                <div className="ai-recommendation-info">
                                    <small>
                                        {product.productType || "STREETWEAR"}
                                    </small>

                                    <h3>{product.name}</h3>

                                    <strong>
                                        ₱{Number(product.price).toLocaleString(
                                            "en-PH",
                                            { minimumFractionDigits: 2 }
                                        )}
                                    </strong>

                                    <Link to="/shop">
                                        VIEW COLLECTION →
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

            </section>

            <section className="ai-recommendations-footer">
                <h2>YOUR STYLE. YOUR STATEMENT.</h2>
                <Link to="/shop">DISCOVER MORE PRODUCTS ↗</Link>
            </section>

        </main>
    );
}
