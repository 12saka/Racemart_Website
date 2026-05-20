import { ChevronLeft, ShieldCheck, Star, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useCart from "../../hooks/useCart";
import useToast from "../../hooks/useToast";
import { getProductById } from "../../services/productService";
import { formatCurrency } from "../../utils/formatCurrency";
import { calculateDiscount } from "../../utils/helpers";

export default function ProductDetails() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { notify } = useToast();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    setStatus("loading");
    getProductById(id)
      .then((item) => {
        setProduct(item);
        setStatus("ready");
      })
      .catch(() => {
        setProduct(null);
        setStatus("error");
      });
  }, [id]);

  if (status === "loading") {
    return <div className="empty-state">Loading product...</div>;
  }

  if (!product || status === "error") {
    return <div className="empty-state">Product not found.</div>;
  }

  const discount = calculateDiscount(product.oldPrice, product.price);

  return (
    <section className="details-page">
      <Link to="/" className="back-link">
        <ChevronLeft size={18} />
        Back to products
      </Link>
      <div className="details-grid">
        <div className="details-image">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="details-info">
          <span className="product-badge">{product.badge}</span>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <div className="rating-row large">
            <Star size={18} fill="currentColor" />
            <strong>{product.rating}</strong>
            <span>{product.reviews} verified reviews</span>
          </div>
          <div className="details-price">
            <strong>{formatCurrency(product.price)}</strong>
            <span>{formatCurrency(product.oldPrice)}</span>
            {discount > 0 && <em>-{discount}%</em>}
          </div>
          <button
            className="btn btn-primary btn-wide"
            onClick={async () => {
              try {
                await addItem(product);
                notify({
                  type: "success",
                  title: "Cart updated",
                  message: `${product.name} has been added.`
                });
              } catch (error) {
                notify({
                  type: "error",
                  title: "Cart update failed",
                  message: error.message
                });
              }
            }}
          >
            Add to cart
          </button>
          <div className="delivery-box">
            <div>
              <Truck size={20} />
              <span>Delivery from 24 hours in major towns</span>
            </div>
            <div>
              <ShieldCheck size={20} />
              <span>Secure checkout and verified seller protection</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
