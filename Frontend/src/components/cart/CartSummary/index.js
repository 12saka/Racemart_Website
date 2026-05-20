import { Link } from "react-router-dom";
import { formatCurrency } from "../../../utils/formatCurrency";

export default function CartSummary({ totals }) {
  return (
    <aside className="summary-panel">
      <h2>Cart summary</h2>
      <div>
        <span>Subtotal</span>
        <strong>{formatCurrency(totals.subtotal)}</strong>
      </div>
      <div>
        <span>Delivery</span>
        <strong>{totals.delivery === 0 ? "Free" : formatCurrency(totals.delivery)}</strong>
      </div>
      <div>
        <span>Service fee</span>
        <strong>{formatCurrency(totals.serviceFee)}</strong>
      </div>
      <div className="summary-total">
        <span>Total</span>
        <strong>{formatCurrency(totals.total)}</strong>
      </div>
      <Link className="btn btn-primary btn-wide" to="/checkout">
        Checkout
      </Link>
    </aside>
  );
}
