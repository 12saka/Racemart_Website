import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AdminPage } from "../../../components/admin/AdminPage";
import useToast from "../../../hooks/useToast";
import { getProductById, updateProduct, getProductCategories } from "../../../services/productService";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("loading");
  const [form, setForm] = useState({
    name: "",
    category: "",
    brand: "",
    price: "",
    oldPrice: "",
    stock: "",
    badge: "",
    image: "",
    description: ""
  });

  useEffect(() => {
    Promise.all([
      getProductCategories().catch(() => []),
      getProductById(id)
    ])
      .then(([cats, product]) => {
        setCategories(cats);
        setForm({
          name: product.name || "",
          category: product.category || "",
          brand: product.brand || "",
          price: product.price || "",
          oldPrice: product.oldPrice || "",
          stock: product.stock || "",
          badge: product.badge || "",
          image: product.image || "",
          description: product.description || ""
        });
        setStatus("ready");
      })
      .catch((error) => {
        notify({ type: "error", title: "Error", message: error.message || "Could not load product details." });
        setStatus("error");
      });
  }, [id, notify]);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    try {
      await updateProduct(id, {
        ...form,
        price: Number(form.price),
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        stock: Number(form.stock)
      });
      notify({ type: "success", title: "Product updated", message: "The product details were saved." });
      navigate("/admin/products");
    } catch (error) {
      notify({ type: "error", title: "Update failed", message: error.message });
    }
  }

  return (
    <AdminPage eyebrow="Catalog" title="Edit product">
      {status === "loading" && <p>Loading product details...</p>}
      {status === "error" && <p style={{ color: "var(--red)" }}>Failed to load product. Please try again.</p>}
      {status === "ready" && (
        <form className="admin-form" onSubmit={submit}>
          <input name="name" value={form.name} onChange={updateField} placeholder="Product name" required />
          
          <input
            name="category"
            value={form.category}
            onChange={updateField}
            placeholder="Category"
            list="product-categories"
            required
          />
          <datalist id="product-categories">
            {categories.map((category) => <option value={category} key={category} />)}
          </datalist>

          <input name="brand" value={form.brand} onChange={updateField} placeholder="Brand" required />
          <input name="price" value={form.price} onChange={updateField} placeholder="Price" type="number" required />
          <input name="oldPrice" value={form.oldPrice} onChange={updateField} placeholder="Old price" type="number" />
          <input name="stock" value={form.stock} onChange={updateField} placeholder="Stock" type="number" required />
          <input name="badge" value={form.badge} onChange={updateField} placeholder="Badge" />
          <input name="image" value={form.image} onChange={updateField} placeholder="Image URL" required />
          <textarea name="description" value={form.description} onChange={updateField} placeholder="Description" required />
          
          <div style={{ display: "flex", gap: "12px", gridColumn: "span 2" }}>
            <button className="btn btn-primary" type="submit">Update product</button>
            <button className="btn btn-secondary" type="button" onClick={() => navigate("/admin/products")}>Cancel</button>
          </div>
        </form>
      )}
    </AdminPage>
  );
}
