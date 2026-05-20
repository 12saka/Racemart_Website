import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import CartSummary from "../../components/cart/CartSummary";
import useCart from "../../hooks/useCart";
import useToast from "../../hooks/useToast";
import { formatCurrency } from "../../utils/formatCurrency";

export default function Cart() {
  const { items, totals, removeItem, updateQuantity } = useCart();
  const { notify } = useToast();

  if (!items.length) {
    return (
      <section className="empty-state">
        <h1>Your cart is empty</h1>
        <p>Add a few Racemart deals and they will appear here.</p>
        <Link className="btn btn-primary" to="/shop">Start shopping</Link>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div>
        <h1>Shopping cart</h1>
        <div className="cart-list">
          {items.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.image} alt={item.name} />
              <div className="cart-item-info">
                <h2>{item.name}</h2>
                <span>{item.brand}</span>
                <strong>{formatCurrency(item.price)}</strong>
              </div>
              <div className="quantity-control">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity">
                  <Minus size={16} />
                </button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity">
                  <Plus size={16} />
                </button>
              </div>
              <button
                className="icon-button danger"
                onClick={async () => {
                  await removeItem(item.id);
                  notify({
                    type: "info",
                    title: "Item removed",
                    message: `${item.name} was removed from your cart.`
                  });
                }}
                aria-label="Remove item"
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
        </div>
      </div>
      <CartSummary totals={totals} />
    </section>
  );
}
