
import { useState } from "react";
import { Link } from "react-router-dom";
import { generateOutfit } from "../services/aiService";
import { getImageUrl } from "../services/api";
import "./AIOutfitGenerator.css";

function OutfitProduct({ title, product }) {
    if (!product) return null;

    const image = product.images?.[0];

    return (
        <div className="outfit-product">
            <div className="outfit-product-image">
                {image ? (
                    <img src={getImageUrl(image)} alt={product.name} />
                ) : (
                    <span>No image</span>
                )}
            </div>

            <div className="outfit-product-info">
                <small>{title}</small>
                <h3>{product.name}</h3>
                <p>₱{Number(product.price).toLocaleString("en-PH", {
                    minimumFractionDigits: 2
                })}</p>
            </div>
        </div>
    );
}

export default function AIOutfitGenerator() {
    const [preferences, setPreferences] = useState({
        style: "",
        color: "",
        maxBudget: ""
    });

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function handleChange(e) {
        setPreferences({
            ...preferences,
            [e.target.name]: e.target.value
        });
    }

    async function handleGenerate(e) {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const data = await generateOutfit({
                ...preferences,
                maxBudget: preferences.maxBudget
                    ? Number(preferences.maxBudget)
                    : undefined
            });

            setResult(data.outfit);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="ai-outfit-page">

            <section className="ai-outfit-hero">
                <span className="ai-eyebrow">YOUR PERSONAL STYLE ASSISTANT</span>
                <h1>AI Outfit Generator</h1>
                <p>
                    Find a look that matches your style. Let STWELVE help
                    you combine your favorite pieces.
                </p>
            </section>

            <section className="ai-outfit-content">
                <form className="ai-outfit-form" onSubmit={handleGenerate}>
                    <h2>Build your outfit</h2>
                    <p>Choose your preferences below.</p>

                    <label htmlFor="style">Preferred Style</label>
                    <select
                        id="style"
                        name="style"
                        value={preferences.style}
                        onChange={handleChange}
                    >
                        <option value="">Any style</option>
                        <option value="casual">Casual</option>
                        <option value="streetwear">Streetwear</option>
                        <option value="minimalist">Minimalist</option>
                        <option value="sporty">Sporty</option>
                        <option value="oversized">Oversized</option>
                        <option value="classic">Classic</option>
                    </select>

                    <label htmlFor="color">Preferred Color</label>
                    <select
                        id="color"
                        name="color"
                        value={preferences.color}
                        onChange={handleChange}
                    >
                        <option value="">Any color</option>
                        <option value="black">Black</option>
                        <option value="white">White</option>
                        <option value="gray">Gray</option>
                        <option value="grey">Grey</option>
                        <option value="blue">Blue</option>
                        <option value="red">Red</option>
                        <option value="beige">Beige</option>
                        <option value="brown">Brown</option>
                    </select>

                    <label htmlFor="maxBudget">Maximum Budget (₱)</label>
                    <input
                        id="maxBudget"
                        type="number"
                        name="maxBudget"
                        min="0"
                        placeholder="e.g. 2500"
                        value={preferences.maxBudget}
                        onChange={handleChange}
                    />

                    {error && <div className="ai-error">{error}</div>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating your outfit..." : "Generate My Outfit"}
                    </button>
                </form>

                <section className="ai-outfit-result">
                    {!result ? (
                        <div className="ai-outfit-empty">
                            <div className="ai-empty-icon">✦</div>
                            <h2>Your outfit will appear here</h2>
                            <p>
                                Select your preferences and generate a
                                complete STWELVE look.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="ai-result-heading">
                                <span className="ai-eyebrow">YOUR GENERATED LOOK</span>
                                <h2>Made for your style.</h2>
                            </div>

                            <div className="ai-outfit-products">
                                <OutfitProduct title="01 — TOP" product={result.top} />
                                <OutfitProduct title="02 — SHORTS" product={result.shorts} />
                                <OutfitProduct title="03 — FOOTWEAR" product={result.footwear} />
                            </div>

                            <div className="ai-outfit-total">
                                <span>Total outfit price</span>
                                <strong>
                                    ₱{Number(result.totalPrice).toLocaleString("en-PH", {
                                        minimumFractionDigits: 2
                                    })}
                                </strong>
                            </div>

                            <Link to="/shop" className="ai-shop-link">
                                Explore the Collection →
                            </Link>
                        </>
                    )}
                </section>
            </section>
        </main>
    );
}
