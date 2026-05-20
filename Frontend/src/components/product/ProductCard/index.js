import { Heart, ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import useCart from "../../../hooks/useCart";
import useToast from "../../../hooks/useToast";
import { formatCurrency } from "../../../utils/formatCurrency";
import { calculateDiscount } from "../../../utils/helpers";
import use3DTilt from "../../../hooks/use3DTilt";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { notify } = useToast();
  const discount = calculateDiscount(product.oldPrice, product.price);
  const tilt = use3DTilt();

  async function handleAdd() {
    try {
      await addItem(product);
      notify({
        type: "success",
        title: "Added to cart",
        message: `${product.name} is ready for checkout.`
      });
    } catch (error) {
      notify({
        type: "error",
        title: "Cart update failed",
        message: error.message
      });
    }
  }

  return (
    <article
      className="product-card"
      style={tilt.tiltStyle}
      onMouseMove={tilt.handleMouseMove}
      onMouseLeave={tilt.handleMouseLeave}
    >
      <Link to={`/products/${product.id}`} className="product-media">
        <img src={product.image} alt={product.name} />
        <span className="product-badge">{product.badge}</span>
      </Link>
      <div className="product-info">
        <Link to={`/products/${product.id}`} className="product-name">
          {product.name}
        </Link>
        <span className="product-brand">{product.brand}</span>
        <div className="price-row">
          <strong>{formatCurrency(product.price)}</strong>
          <span>{formatCurrency(product.oldPrice)}</span>
          {discount > 0 && <em>-{discount}%</em>}
        </div>
        <div className="rating-row">
          <Star size={16} fill="currentColor" />
          <span>{product.rating}</span>
          <small>({product.reviews})</small>
        </div>
        <div className="card-actions">
          <button className="btn btn-primary" onClick={handleAdd}>
            <ShoppingCart size={17} />
            Add
          </button>
          <button
            className="icon-button"
            aria-label={`Save ${product.name}`}
            onClick={() =>
              notify({
                type: "info",
                title: "Saved for later",
                message: `${product.name} was added to your wishlist preview.`
              })
            }
          >
            <Heart size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
