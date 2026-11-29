
import { useEffect, useState } from "react";
import "./Categories.css";

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api/v1";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_URL}/categories`);
            const data = await response.json();

            if (data.success) {
                setCategories(data.categories || []);
            }
        } catch (error) {
            setMessage("Unable to load categories.");
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setName("");
        setDescription("");
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please log in as Admin.");
            return;
        }

        const slug = name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        try {
            const response = await fetch(
                editingId
                    ? `${API_URL}/categories/${editingId}`
                    : `${API_URL}/categories`,
                {
                    method: editingId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: name.trim(),
                        slug,
                        description
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Unable to save category."
                );
                return;
            }

            setMessage(
                editingId
                    ? "Category updated successfully!"
                    : "Category added successfully!"
            );

            resetForm();
            await fetchCategories();

        } catch (error) {
            setMessage("Cannot connect to the backend.");
        }
    };

    const handleEdit = (category) => {
        setEditingId(category._id);
        setName(category.name || "");
        setDescription(category.description || "");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (category) => {
        if (!window.confirm(
            `Delete category "${category.name}"?`
        )) return;

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `${API_URL}/categories/${category._id}`,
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
                    data.message || "Unable to delete category."
                );
                return;
            }

            setMessage("Category deleted successfully!");
            await fetchCategories();

        } catch (error) {
            setMessage("Cannot connect to the backend.");
        }
    };

    return (
        <main className="categories-admin-page">
            <div className="categories-admin-header">
                <div>
                   
                    <h1>Category Management</h1>
                    <span>
                        Organize product categories.
                    </span>
                </div>
            </div>

            {message && (
                <div className="category-admin-message">
                    {message}
                </div>
            )}

            <section className="category-admin-card">
                <h2>
                    {editingId ? "Edit Category" : "Add New Category"}
                </h2>

                <form onSubmit={handleSubmit}>
                    <label>Category Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Men's Bottoms"
                        required
                    />

                    <label>Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter category description"
                    />

                    <div className="category-admin-actions">
                        <button type="submit">
                            {editingId ? "Save Changes" : "Add Category"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="category-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="category-admin-card">
                <h2>Existing Categories ({categories.length})</h2>

                {loading ? (
                    <p>Loading categories...</p>
                ) : categories.length === 0 ? (
                    <p>No categories found.</p>
                ) : (
                    <div className="category-admin-list">
                        {categories.map((category) => (
                            <div
                                className="category-admin-item"
                                key={category._id}
                            >
                                <div>
                                    <h3>{category.name}</h3>
                                    <p>
                                        {category.description ||
                                            "No description"}
                                    </p>
                                </div>

                                <div className="category-item-actions">
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(category)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        className="category-delete-btn"
                                        onClick={() => handleDelete(category)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default Categories;
