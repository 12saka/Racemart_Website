import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminPage } from "../../../components/admin/AdminPage";
import useToast from "../../../hooks/useToast";
import { createProduct, getProductCategories } from "../../../services/productService";

export default function AddProduct() {
  const navigate = useNavigate();
  const { notify } = useToast();
  const [categories, setCategories] = useState([]);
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
    getProductCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    try {
      await createProduct({
        ...form,
        price: Number(form.price),
        oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
        stock: Number(form.stock)
      });
      notify({ type: "success", title: "Product created", message: "The backend catalog was updated." });
      navigate("/admin/products");
    } catch (error) {
      notify({ type: "error", title: "Could not create product", message: error.message });
    }
  }

  return (
    <AdminPage eyebrow="Catalog" title="Add product">
      <form className="admin-form" onSubmit={submit}>
        <input name="name" value={form.name} onChange={updateField} placeholder="Product name" required />
        <input name="category" value={form.category} onChange={updateField} placeholder="Category" list="product-categories" required />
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
        <button className="btn btn-primary" type="submit">Save product</button>
      </form>
    </AdminPage>
  );
}
