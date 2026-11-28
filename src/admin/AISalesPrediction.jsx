import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSalesPrediction } from "../services/aiService";
import "./AISalesPrediction.css";

export default function AISalesPrediction() {
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadPrediction() {
        try {
            setLoading(true);
            setError("");

            const data = await getSalesPrediction();

            setPrediction(data.prediction);
        } catch (err) {
            setError(err.message || "Unable to load sales prediction.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPrediction();
    }, []);

    function formatCurrency(value) {
        return Number(value || 0).toLocaleString("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2
        });
    }

    function formatPercentage(value) {
        if (value === null || value === undefined) {
            return "N/A";
        }

        return `${value > 0 ? "+" : ""}${value}%`;
    }

    return (
        <main className="ai-sales-page">

            <header className="ai-sales-header">
                <div>
                    <span>STWELVE COLLECTION</span>
                    <h1>AI SALES PREDICTION</h1>
                    <p>
                        Analyze sales performance and estimate future
                        product demand.
                    </p>
                </div>

                <Link to="/admin" className="ai-sales-back">
                    ← BACK TO DASHBOARD
                </Link>
            </header>

            <section className="ai-sales-content">

                <div className="ai-sales-title">
                    <div>
                        <span>BUSINESS INTELLIGENCE</span>
                        <h2>Sales Analytics Overview</h2>
                        <p>
                            Current 30-day performance compared with
                            the previous 30 days.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadPrediction}
                        disabled={loading}
                    >
                        {loading ? "ANALYZING..." : "↻ REFRESH DATA"}
                    </button>
                </div>

                {loading ? (
                    <div className="ai-sales-message">
                        <div className="ai-sales-loader"></div>
                        <h3>Analyzing your sales data...</h3>
                        <p>Please wait while we prepare your report.</p>
                    </div>
                ) : error ? (
                    <div className="ai-sales-message">
                        <h3>Unable to load sales prediction</h3>
                        <p>{error}</p>

                        <button type="button" onClick={loadPrediction}>
                            TRY AGAIN
                        </button>
                    </div>
                ) : prediction ? (
                    <>
                        <div className="ai-sales-period">
                            <span>ANALYSIS PERIOD</span>
                            <strong>{prediction.period}</strong>
                        </div>

                        <div className="ai-sales-stats">

                            <article className="ai-sales-stat">
                                <span>CURRENT 30-DAY SALES</span>
                                <h3>{formatCurrency(prediction.currentSales)}</h3>
                                <p>Sales during the latest 30 days</p>
                            </article>

                            <article className="ai-sales-stat">
                                <span>PREVIOUS 30-DAY SALES</span>
                                <h3>{formatCurrency(prediction.previousSales)}</h3>
                                <p>Sales during the previous 30 days</p>
                            </article>

                            <article className="ai-sales-stat">
                                <span>SALES GROWTH</span>
                                <h3 className={
                                    prediction.salesGrowthPercentage > 0
                                        ? "ai-sales-positive"
                                        : prediction.salesGrowthPercentage < 0
                                        ? "ai-sales-negative"
                                        : ""
                                }>
                                    {formatPercentage(
                                        prediction.salesGrowthPercentage
                                    )}
                                </h3>
                                <p>Change from the previous period</p>
                            </article>

                            <article className="ai-sales-stat ai-sales-highlight">
                                <span>PREDICTED NEXT 30-DAY SALES</span>
                                <h3>
                                    {formatCurrency(
                                        prediction.predictedNext30DaysSales
                                    )}
                                </h3>
                                <p>Estimated sales for the next 30 days</p>
                            </article>

                        </div>

                        <section className="ai-sales-table-section">
                            <div className="ai-sales-table-heading">
                                <div>
                                    <span>PRODUCT PERFORMANCE</span>
                                    <h2>Product Demand Forecast</h2>
                                    <p>
                                        Estimated product demand based on
                                        recent order history.
                                    </p>
                                </div>
                            </div>

                            {prediction.products?.length > 0 ? (
                                <div className="ai-sales-table-wrapper">
                                    <table className="ai-sales-table">
                                        <thead>
                                            <tr>
                                                <th>PRODUCT</th>
                                                <th>TYPE</th>
                                                <th>PREVIOUS 30 DAYS</th>
                                                <th>CURRENT 30 DAYS</th>
                                                <th>PREDICTED DEMAND</th>
                                                <th>AVAILABLE STOCK</th>
                                                <th>TREND</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {prediction.products.map((product) => (
                                                <tr key={product.productId}>
                                                    <td className="ai-sales-product-name">
                                                        {product.productName}
                                                    </td>

                                                    <td>{product.productType}</td>

                                                    <td>
                                                        {product.previous30DayDemand}
                                                    </td>

                                                    <td>
                                                        {product.current30DayDemand}
                                                    </td>

                                                    <td className="ai-sales-predicted">
                                                        {product.predictedNext30DayDemand}
                                                    </td>

                                                    <td>{product.availableStock}</td>

                                                    <td>
                                                        <span className={
                                                            `ai-sales-trend ${String(
                                                                product.trend
                                                            ).toLowerCase()}`
                                                        }>
                                                            {product.trend}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="ai-sales-empty">
                                    No order history is available for
                                    product demand analysis yet.
                                </div>
                            )}
                        </section>

                        <div className="ai-sales-note">
                            <strong>How this prediction works</strong>
                            <p>
                                The system compares product quantities and
                                sales from the latest 30 days with the
                                previous 30 days. It uses the observed
                                difference to estimate the next 30 days.
                                These are estimates, not guaranteed results.
                            </p>
                        </div>
                    </>
                ) : null}

            </section>
        </main>
    );
}
