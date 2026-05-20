import { Link } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { AdminEmptyRow, AdminFeedback, AdminPage } from "../../../components/admin/AdminPage";
import { getProducts, deleteProduct, getProductCategories } from "../../../services/productService";
import { formatCurrency } from "../../../utils/formatCurrency";
import useToast from "../../../hooks/useToast";

export default function AdminProducts() {
  const { notify } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("loading");
  
  // Filtering states
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  function loadData() {
    setStatus("loading");
    Promise.all([
      getProducts(),
      getProductCategories().catch(() => [])
    ])
      .then(([items, cats]) => {
        setProducts(items);
        setCategories(cats);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id, name) {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }
    try {
      await deleteProduct(id);
      notify({
        type: "success",
        title: "Product Deleted",
        message: `Successfully deleted product "${name}"`
      });
      // Remove from state list
      setProducts((current) => current.filter((p) => p.id !== id));
    } catch (err) {
      notify({
        type: "error",
        title: "Deletion Failed",
        message: err.message || "Could not delete product."
      });
    }
  }

  // Filter products reactively in frontend
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name?.toLowerCase().includes(search.toLowerCase()) ||
                            product.brand?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  return (
    <AdminPage eyebrow="Catalog" title="Products" actions={<Link className="btn btn-primary" to="/admin/products/add">Add product</Link>}>
      {status === "loading" && <AdminFeedback>Loading products...</AdminFeedback>}
      {status === "error" && <AdminFeedback type="error">Could not load products from the backend.</AdminFeedback>}
      
      {/* Filtering Toolbar */}
      <div className="admin-toolbar" style={{ display: "flex", gap: "16px", marginBottom: "20px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search by name or brand..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="admin-search-input"
          style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--line)", flex: 1, minWidth: "200px" }}
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="admin-category-select"
          style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--line)", minWidth: "150px" }}
        >
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option value={cat} key={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Price</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <img src={product.image} alt={product.name} style={{ width: "32px", height: "32px", objectFit: "cover", borderRadius: "4px" }} />
                    <div>
                      <strong>{product.name}</strong>
                      <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{product.brand}</div>
                    </div>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>{product.stock}</td>
                <td>{formatCurrency(product.price)}</td>
                <td>
                  <span className={`status-badge ${product.stock > 0 ? "status-paid" : "status-cancelled"}`}>
                    {product.stock > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </td>
                <td style={{ textAlign: "right" }}>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                    <Link className="btn btn-sm btn-secondary" to={`/admin/products/edit/${product.id}`}>
                      Edit
                    </Link>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(product.id, product.name)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {status === "ready" && filteredProducts.length === 0 && (
              <AdminEmptyRow colSpan={6} message="No products found matching filters." />
            )}
          </tbody>
        </table>
      </div>
    </AdminPage>
  );
}
