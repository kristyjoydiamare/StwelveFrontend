
import { API_URL } from "./api";

// Reusable authenticated request
async function aiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/ai${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "AI request failed.");
    }

    return data;
}

// 1. General product recommendations
export async function getRecommendations(preferences = {}) {
    const params = new URLSearchParams(preferences);

    return aiRequest(`/recommendations?${params.toString()}`);
}

// 2. AI outfit generator
export async function generateOutfit(preferences = {}) {
    return aiRequest("/outfit", {
        method: "POST",
        body: JSON.stringify(preferences)
    });
}

// 3. Personalized shopping recommendations
export async function getPersonalizedRecommendations() {
    return aiRequest("/personalized");
}

// 4. Admin sales prediction
export async function getSalesPrediction() {
    return aiRequest("/sales-prediction");
}

// 5. Product description generator
export async function generateDescription(productData) {
    return aiRequest("/generate-description", {
        method: "POST",
        body: JSON.stringify(productData)
    });
}
