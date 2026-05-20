import { AlertTriangle, Boxes, ClipboardList, RefreshCw, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AdminEmptyRow, AdminFeedback, AdminPage } from "../../../components/admin/AdminPage";
import { getProducts, updateProduct } from "../../../services/productService";
import useToast from "../../../hooks/useToast";

export default function Inventory() {
  const { notify } = useToast();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  
  // Filtering & Inline edit states
  const [search, setSearch] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(true);
  const [restockValues, setRestockValues] = useState({}); // { productId: value }
  const [updatingId, setUpdatingId] = useState(null);

  function loadInventory() {
    setStatus("loading");
    getProducts()
      .then((items) => {
        setProducts(items);
        // Initialize inputs with current stock values
        const vals = {};
        items.forEach((p) => {
          vals[p.id] = p.stock;
        });
        setRestockValues(vals);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }

  useEffect(() => {
    loadInventory();
  }, []);

  async function handleRestockUpdate(id, name) {
    const newStock = Number(restockValues[id]);
    if (isNaN(newStock) || newStock < 0) {
      notify({
        type: "error",
        title: "Invalid Stock",
        message: "Please enter a valid non-negative number."
      });
      return;
    }

    setUpdatingId(id);
    try {
      await updateProduct(id, { stock: newStock });
      notify({
        type: "success",
        title: "Stock Updated",
        message: `Successfully set stock for "${name}" to ${newStock}`
      });
      
      // Update local state
      setProducts((current) =>
        current.map((p) => (p.id === id ? { ...p, stock: newStock } : p))
      );
    } catch (err) {
      notify({
        type: "error",
        title: "Update Failed",
        message: err.message || "Failed to update stock count."
      });
    } finally {
      setUpdatingId(null);
    }
  }

  function handleInputChange(id, val) {
    setRestockValues((prev) => ({
      ...prev,
      [id]: val
    }));
  }

  const lowStock = useMemo(() => products.filter((product) => product.stock <= 10), [products]);

  const filteredProducts = useMemo(() => {
    const list = showLowStockOnly ? lowStock : products;
    return list.filter((p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.brand?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, lowStock, showLowStockOnly, search]);

  return (
    <AdminPage eyebrow="Stock" title="Inventory" actions={
      <button className="btn btn-secondary" onClick={loadInventory} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <RefreshCw size={16} /> Reload
      </button>
    }>
      <div className="admin-card-grid three">
        <article className="stat-card dark"><Boxes size={20} /><span>Total products</span><strong>{products.length}</strong></article>
        <article className="stat-card dark"><AlertTriangle size={20} /><span>Low stock</span><strong>{lowStock.length}</strong></article>
        <article className="stat-card dark"><ClipboardList size={20} /><span>Tracked items</span><strong>{products.reduce((sum, product) => sum + product.stock, 0)}</strong></article>
      </div>

      {status === "loading" && <AdminFeedback>Loading inventory...</AdminFeedback>}
      {status === "error" && <AdminFeedback type="error">Could not load inventory from the backend.</AdminFeedback>}

      {status === "ready" && (
        <>
          {/* Inventory Filters Toolbar */}
          <div className="admin-toolbar" style={{ display: "flex", gap: "16px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative", flex: 1, minWidth: "250px" }}>
              <input
                type="text"
                placeholder="Search inventory by name, brand, category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="admin-search-input"
                style={{ padding: "8px 12px 8px 36px", borderRadius: "6px", border: "1px solid var(--line)", width: "100%" }}
              />
              <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} />
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                className={`btn btn-sm ${showLowStockOnly ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setShowLowStockOnly(true)}
              >
                Low Stock (≤ 10)
              </button>
              <button
                className={`btn btn-sm ${!showLowStockOnly ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setShowLowStockOnly(false)}
              >
                All Inventory
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Current Stock</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Inline Restock Count</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <img src={product.image} alt={product.name} style={{ width: "32px", height: "32px", objectFit: "cover", borderRadius: "4px" }} />
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{product.brand}</td>
                    <td>
                      <strong style={{ color: product.stock <= 10 ? "var(--red)" : "inherit" }}>
                        {product.stock}
                      </strong>
                    </td>
                    <td>
                      <span className={`status-badge ${product.stock <= 10 ? "status-pending_payment" : "status-paid"}`}>
                        {product.stock <= 10 ? "Restock Required" : "Ok"}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "8px", alignItems: "center" }}>
                        <input
                          type="number"
                          min={0}
                          value={restockValues[product.id] ?? ""}
                          onChange={(e) => handleInputChange(product.id, e.target.value)}
                          style={{
                            width: "80px",
                            padding: "6px",
                            borderRadius: "6px",
                            border: "1px solid var(--line)",
                            textAlign: "center"
                          }}
                          disabled={updatingId === product.id}
                        />
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleRestockUpdate(product.id, product.name)}
                          disabled={updatingId === product.id}
                        >
                          {updatingId === product.id ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <AdminEmptyRow colSpan={6} message="No products match your inventory filter." />
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminPage>
  );
}
