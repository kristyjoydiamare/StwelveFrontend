
const API_URL = (
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1"
).replace(/\/+$/, "");

const SERVER_URL = (
    import.meta.env.VITE_SERVER_URL ||
    "http://localhost:5000"
).replace(/\/+$/, "");

// ==========================================
// REUSABLE AUTHENTICATED REQUEST
// ==========================================

async function authenticatedRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// ==========================================
// REGISTER
// ==========================================

export async function registerUser(userData) {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
    }

    return data;
}

// ==========================================
// LOGIN
// ==========================================

export async function loginUser(credentials) {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(credentials)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed.");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    return data;
}

// ==========================================
// LOGOUT
// ==========================================

export async function logoutUser() {
    try {
        await fetch(`${API_URL}/auth/logout`, {
            method: "POST"
        });
    } finally {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }
}

// ==========================================
// CUSTOMER PROFILE
// ==========================================

export async function getCustomerProfile() {
    return authenticatedRequest("/auth/customer-profile");
}

export async function updateCustomerProfile(profileData) {
    const data = await authenticatedRequest("/auth/customer-profile", {
        method: "PUT",
        body: JSON.stringify(profileData)
    });

    if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
    }

    return data;
}

export async function changeCustomerPassword(passwordData) {
    return authenticatedRequest("/auth/customer-change-password", {
        method: "PUT",
        body: JSON.stringify(passwordData)
    });
}

// ==========================================
// PRODUCTS
// ==========================================

export async function getProducts() {
    const response = await fetch(`${API_URL}/products`);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to load products.");
    }

    return data;
}

// ==========================================
// ORDERS
// ==========================================

// CREATE ORDER
export async function createOrder(orderData) {
    return authenticatedRequest("/orders", {
        method: "POST",
        body: JSON.stringify(orderData)
    });
}
// ==========================================
// COUPONS
// ==========================================

// VALIDATE COUPON
export async function validateCoupon(couponData) {
    return authenticatedRequest("/coupons/validate", {
        method: "POST",
        body: JSON.stringify(couponData)
    });
}
// GET CUSTOMER ORDERS
export async function getMyOrders() {
    return authenticatedRequest("/orders/my-orders");
}

// DELETE CUSTOMER CANCELLED ORDER
export async function deleteMyOrder(orderId) {
    return authenticatedRequest(`/orders/${orderId}`, {
        method: "DELETE"
    });
}

// ==========================================
// MAYA CHECKOUT
// ==========================================

// CREATE MAYA CHECKOUT SESSION
export async function createMayaCheckout(orderData) {
    return authenticatedRequest("/maya/checkout", {
        method: "POST",
        body: JSON.stringify(orderData)
    });
}

// GET MAYA PAYMENT STATUS
export async function getMayaPaymentStatus(orderId) {
    return authenticatedRequest(`/maya/order/${orderId}/status`);
}

// ==========================================
// CUSTOMER NOTIFICATIONS
// ==========================================

// GET CUSTOMER NOTIFICATIONS
export async function getNotifications() {
    return authenticatedRequest("/notifications");
}

// MARK ONE NOTIFICATION AS READ
export async function markNotificationRead(notificationId) {
    return authenticatedRequest(
        `/notifications/${notificationId}/read`,
        {
            method: "PATCH"
        }
    );
}

// MARK ALL NOTIFICATIONS AS READ
export async function markAllNotificationsRead() {
    return authenticatedRequest("/notifications/read-all", {
        method: "PATCH"
    });
}

// ==========================================
// IMAGE URL
// ==========================================

export function getImageUrl(image) {
    if (!image) return "";

    if (image.startsWith("http")) {
        return image;
    }

    return `${SERVER_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

// ==========================================
// EXPORT API URLS
// ==========================================

export { API_URL, SERVER_URL };
