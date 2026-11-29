import { useEffect, useState } from "react";
import "./Products.css";

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1";

const IMAGE_URL =
    import.meta.env.VITE_SERVER_URL ||
    "http://localhost:5000";

const emptyForm = {
    name: "",
    description: "",
    category: "",
    productType: "Tops",
    price: "",
    brand: "STWELVE COLLECTION"
};

const emptyVariation = {
    size: "",
    color: "",
    stock: ""
};

export default function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [typeFilter, setTypeFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [message, setMessage] = useState("");

    const [selectedImage, setSelectedImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [dragging, setDragging] = useState(false);

    const [formData, setFormData] = useState(emptyForm);
    const [variations, setVariations] = useState([
        { ...emptyVariation }
    ]);

    // =====================================
    // INITIAL DATA
    // =====================================

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    // =====================================
    // IMAGE PREVIEW
    // =====================================

    useEffect(() => {
        if (!selectedImage) {
            setPreview("");
            return;
        }

        const imageURL = URL.createObjectURL(selectedImage);
        setPreview(imageURL);

        return () => URL.revokeObjectURL(imageURL);
    }, [selectedImage]);

    // =====================================
    // FETCH ALL PRODUCTS FOR ADMIN
    // INCLUDES AVAILABLE AND ARCHIVED
    // =====================================

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please log in to your Admin account first.");
                return;
            }

            const response = await fetch(
                `${API_URL}/products/admin/all`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to retrieve products."
                );
            }

            if (data.success) {
                setProducts(data.products || []);
            }

        } catch (error) {
            console.error("Products error:", error);
            setMessage(error.message || "Unable to load products.");
        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // FETCH CATEGORIES
    // =====================================

    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_URL}/categories`);
            const data = await response.json();

            if (data.success) {
                setCategories(data.categories || []);
            }
        } catch (error) {
            console.error("Categories error:", error);
        }
    };

    // =====================================
    // FILTER PRODUCTS
    // =====================================

    const filteredProducts = products.filter((product) => {
        const matchesSearch = (product.name || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const productCategoryId =
            typeof product.category === "object"
                ? product.category?._id
                : product.category;

        const matchesCategory =
            categoryFilter === "All" ||
            String(productCategoryId) === String(categoryFilter);

        const matchesType =
            typeFilter === "All" ||
            product.productType === typeFilter;

        const matchesStatus =
            statusFilter === "All" ||
            (product.status || "Available") === statusFilter;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesType &&
            matchesStatus
        );
    });

    // =====================================
    // CLEAR FILTERS
    // =====================================

    const clearFilters = () => {
        setSearchTerm("");
        setCategoryFilter("All");
        setTypeFilter("All");
        setStatusFilter("All");
    };

    // =====================================
    // RESET FORM
    // =====================================

    const resetForm = () => {
        setFormData({ ...emptyForm });
        setVariations([{ ...emptyVariation }]);
        setSelectedImage(null);
        setEditingProduct(null);
        setShowForm(false);
        setDragging(false);
        setMessage("");
    };

    // =====================================
    // HANDLE INPUT CHANGES
    // =====================================

    const handleChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    // =====================================
    // VARIATION MANAGEMENT
    // =====================================

    const handleVariationChange = (index, field, value) => {
        setVariations((previous) =>
            previous.map((variation, i) =>
                i === index
                    ? { ...variation, [field]: value }
                    : variation
            )
        );
    };

    const addVariation = () => {
        setVariations((previous) => [
            ...previous,
            { ...emptyVariation }
        ]);
    };

    const removeVariation = (index) => {
        setVariations((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    // =====================================
    // IMAGE VALIDATION
    // =====================================

    const handleImage = (file) => {
        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setMessage(
                "Only JPG, JPEG, PNG, and WEBP images are allowed."
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage("Image must be 5 MB or smaller.");
            return;
        }

        setMessage("");
        setSelectedImage(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        handleImage(e.dataTransfer.files[0]);
    };

    // =====================================
    // EDIT PRODUCT
    // =====================================

    const handleEdit = (product) => {
        setEditingProduct(product);

        setFormData({
            name: product.name || "",
            description: product.description || "",
            category: product.category?._id || product.category || "",
            productType: product.productType || "Tops",
            price: product.price ?? "",
            brand: product.brand || "STWELVE COLLECTION"
        });

        setVariations(
            product.variations?.length
                ? product.variations.map((variation) => ({
                    _id: variation._id,
                    size: variation.size || "",
                    color: variation.color || "",
                    stock: String(variation.stock ?? "")
                }))
                : [{ ...emptyVariation }]
        );

        setSelectedImage(null);
        setMessage("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // =====================================
    // FORM VALIDATION
    // =====================================

    const validateForm = () => {
        if (!formData.name.trim()) {
            setMessage("Please enter a product name.");
            return false;
        }

        if (!formData.category) {
            setMessage("Please select a category.");
            return false;
        }

        if (!formData.description.trim()) {
            setMessage("Please enter a product description.");
            return false;
        }

        if (
            formData.price === "" ||
            !Number.isFinite(Number(formData.price)) ||
            Number(formData.price) < 0
        ) {
            setMessage("Please enter a valid product price.");
            return false;
        }

        if (!editingProduct && !selectedImage) {
            setMessage("Please select a product image.");
            return false;
        }

        if (variations.length === 0) {
            setMessage("Please add at least one product variation.");
            return false;
        }

        const hasInvalidVariation = variations.some((variation) => {
            const stockValue = String(variation.stock).trim();

            return (
                !variation.size.trim() ||
                !variation.color.trim() ||
                stockValue === "" ||
                !/^\d+$/.test(stockValue)
            );
        });

        if (hasInvalidVariation) {
            setMessage(
                "Complete every variation and enter a valid whole-number stock quantity."
            );
            return false;
        }

        const variationKeys = variations.map(
            (variation) =>
                `${variation.size.trim().toLowerCase()}-${variation.color.trim().toLowerCase()}`
        );

        if (new Set(variationKeys).size !== variationKeys.length) {
            setMessage(
                "Duplicate size and color combinations are not allowed."
            );
            return false;
        }

        return true;
    };

    // =====================================
    // ADD / UPDATE PRODUCT
    // =====================================

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!validateForm()) return;

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please log in to your Admin account first.");
                return;
            }

            const preparedVariations = variations.map((variation) => ({
                ...(variation._id ? { _id: variation._id } : {}),
                size: variation.size.trim(),
                color: variation.color.trim(),
                stock: Number(variation.stock)
            }));

            const productData = new FormData();

            productData.append("name", formData.name.trim());
            productData.append(
                "description",
                formData.description.trim()
            );
            productData.append("category", formData.category);
            productData.append("productType", formData.productType);
            productData.append(
                "price",
                String(Number(formData.price))
            );
            productData.append("brand", formData.brand);
            productData.append(
                "variations",
                JSON.stringify(preparedVariations)
            );

            let response;

            if (editingProduct) {
                // Replace image only if a new image was selected.
                if (selectedImage) {
                    productData.append("image", selectedImage);
                }

                response = await fetch(
                    `${API_URL}/products/${editingProduct._id}`,
                    {
                        method: "PUT",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        body: productData
                    }
                );
            } else {
                productData.append("status", "Available");
                productData.append("isFeatured", "false");
                productData.append("image", selectedImage);

                response = await fetch(`${API_URL}/products`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: productData
                });
            }

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message ||
                    data.error ||
                    "Unable to save product."
                );
                return;
            }

            resetForm();
            await fetchProducts();

            setMessage(
                editingProduct
                    ? "Product updated successfully!"
                    : "Product added successfully!"
            );

        } catch (error) {
            console.error("Save product error:", error);
            setMessage("Cannot connect to the backend server.");
        }
    };

    // =====================================
    // DELETE PRODUCT
    // PERMANENT DELETION
    // =====================================

    const handleDelete = async (product) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to permanently delete "${product.name}"?`
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please log in to your Admin account first.");
                return;
            }

            const response = await fetch(
                `${API_URL}/products/${product._id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Unable to delete product."
                );
                return;
            }

            await fetchProducts();
            setMessage("Product deleted successfully!");

        } catch (error) {
            console.error("Delete product error:", error);
            setMessage("Cannot connect to the backend server.");
        }
    };

    // =====================================
    // OPEN ADD PRODUCT FORM
    // =====================================

    const openAddForm = () => {
        if (showForm) {
            resetForm();
            return;
        }

        setEditingProduct(null);
        setFormData({ ...emptyForm });
        setVariations([{ ...emptyVariation }]);
        setSelectedImage(null);
        setMessage("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // =====================================
    // DISPLAY
    // =====================================

    return (
        <div className="products-page">

            <div className="products-header">
                <div>
                    <h1>Products</h1>
                    <p>Manage your products.</p>
                </div>

                <button
                    type="button"
                    className="add-product-btn"
                    onClick={openAddForm}
                >
                    + Add Product
                </button>
            </div>

            {message && (
                <p className="product-message">{message}</p>
            )}

            {showForm && (
                <div className="products-card">
                    <h2>
                        {editingProduct ? "Edit Product" : "Add New Product"}
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div className="product-form-grid">

                            <div className="form-group">
                                <label>Product Name</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Category</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select category</option>

                                    {categories.map((category) => (
                                        <option
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe your product"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Product Type</label>
                                <select
                                    name="productType"
                                    value={formData.productType}
                                    onChange={handleChange}
                                >
                                    <option value="Tops">Tops</option>
                                    <option value="Shorts">Shorts</option>
                                    <option value="Footwear">Footwear</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Price (₱)</label>
                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="Enter price"
                                    required
                                />
                            </div>

                        </div>

                        <div className="variation-section">
                            <div className="variation-heading">
                                <div>
                                    <h3>Product Variations</h3>
                                    <p>
                                        Add the available sizes, colors, and stock.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="add-variation-btn"
                                    onClick={addVariation}
                                >
                                    + Add Variation
                                </button>
                            </div>

                            {variations.map((variation, index) => (
                                <div
                                    className="variation-row"
                                    key={variation._id || index}
                                >
                                    <div className="form-group">
                                        <label>Size</label>
                                        <input
                                            type="text"
                                            value={variation.size}
                                            onChange={(e) =>
                                                handleVariationChange(
                                                    index,
                                                    "size",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="e.g. S, M, L, XL"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Color</label>
                                        <input
                                            type="text"
                                            value={variation.color}
                                            onChange={(e) =>
                                                handleVariationChange(
                                                    index,
                                                    "color",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="e.g. Black, White"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Stock Quantity</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={variation.stock}
                                            onChange={(e) =>
                                                handleVariationChange(
                                                    index,
                                                    "stock",
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Enter stock"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        className="remove-variation-btn"
                                        onClick={() => removeVariation(index)}
                                        disabled={variations.length === 1}
                                        title="Remove variation"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="form-group image-upload-group">
                            <label>
                                {editingProduct
                                    ? "Replace Product Image (Optional)"
                                    : "Product Image"}
                            </label>

                            <div
                                className={`image-dropzone ${dragging ? "dragging" : ""}`}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setDragging(true);
                                }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={handleDrop}
                            >
                                {preview ? (
                                    <div className="image-preview">
                                        <img
                                            src={preview}
                                            alt="New product preview"
                                        />

                                        <p>{selectedImage?.name}</p>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedImage(null)}
                                        >
                                            Remove Selected Image
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {editingProduct &&
                                            editingProduct.images?.[0] && (
                                                <div className="image-preview">
                                                    <img
                                                        src={`${IMAGE_URL}${editingProduct.images[0]}`}
                                                        alt="Current product"
                                                    />
                                                    <p>Current product image</p>
                                                </div>
                                            )}

                                        <div className="upload-icon">↑</div>
                                        <h3>Drag and drop your image here</h3>
                                        <p>
                                            or browse files from your computer
                                        </p>

                                        <label className="browse-image-btn">
                                            Browse Files
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                hidden
                                                onChange={(e) =>
                                                    handleImage(e.target.files[0])
                                                }
                                            />
                                        </label>

                                        <small>
                                            JPG, PNG, WEBP • Maximum 5 MB
                                        </small>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="product-form-actions">
                            <button
                                type="submit"
                                className="add-product-btn"
                            >
                                {editingProduct
                                    ? "Save Changes"
                                    : "Save Product"}
                            </button>

                            <button
                                type="button"
                                className="cancel-product-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="products-card">
                <h2>All Products ({filteredProducts.length})</h2>

                <div className="product-filters">

                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="All">All Categories</option>

                        {categories.map((category) => (
                            <option key={category._id} value={category._id}>
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                    >
                        <option value="All">All Types</option>
                        <option value="Tops">Tops</option>
                        <option value="Shorts">Shorts</option>
                        <option value="Footwear">Footwear</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Status</option>
                        <option value="Available">Available</option>
                        <option value="Archived">Archived</option>
                    </select>

                    <button
                        type="button"
                        className="clear-filters-btn"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>

                </div>

                {loading ? (
                    <p>Loading products...</p>
                ) : products.length === 0 ? (
                    <p>No products found yet.</p>
                ) : filteredProducts.length === 0 ? (
                    <p>No products match your search or filters.</p>
                ) : (
                    <div className="products-table-wrapper">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Total Stock</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr key={product._id}>
                                        <td>
                                            <img
                                                src={
                                                    product.images?.[0]
                                                        ? `${IMAGE_URL}${product.images[0]}`
                                                        : "https://placehold.co/60x60?text=No+Image"
                                                }
                                                alt={product.name}
                                                className="product-table-image"
                                            />
                                        </td>

                                        <td>{product.name}</td>

                                        <td>
                                            {product.category?.name || "Uncategorized"}
                                        </td>

                                        <td>
                                            ₱{Number(product.price).toLocaleString("en-PH")}
                                        </td>

                                        <td>
                                            {product.variations?.reduce(
                                                (total, variation) =>
                                                    total + Number(variation.stock || 0),
                                                0
                                            ) ?? 0}
                                        </td>

                                        <td>{product.status || "Available"}</td>

                                        <td>
                                            <div className="product-actions">
                                                <button
                                                    type="button"
                                                    className="edit-product-btn"
                                                    onClick={() => handleEdit(product)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete-product-btn"
                                                    onClick={() => handleDelete(product)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
