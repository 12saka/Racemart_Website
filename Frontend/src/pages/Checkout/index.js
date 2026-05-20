import { CreditCard, MapPin, ShieldCheck, Smartphone, Loader2, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CartSummary from "../../components/cart/CartSummary";
import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";
import useToast from "../../hooks/useToast";
import { orderService } from "../../services/orderService";

export default function Checkout() {
  const { user } = useAuth();
  const { totals, clearCart } = useCart();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [city, setCity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("mpesa");
  const [phoneNumber, setPhoneNumber] = useState(user.phone || "");

  // M-Pesa Modal Simulation State
  const [showMpesaModal, setShowMpesaModal] = useState(false);
  const [mpesaPin, setMpesaPin] = useState("");
  const [modalStep, setModalStep] = useState(1); // 1 = Enter PIN, 2 = Processing, 3 = Success
  const [txnCode, setTxnCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generates a mock M-Pesa transaction ID
  function generateTxnCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "MPESA-TXN-";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async function handleCheckout(e) {
    e.preventDefault();

    if (!totals.count) {
      notify({
        type: "error",
        title: "Cart is empty",
        message: "Add products before placing an order."
      });
      return;
    }

    if (!deliveryAddress.trim() || !city.trim()) {
      notify({
        type: "error",
        title: "Delivery details needed",
        message: "Enter your delivery address and city."
      });
      return;
    }

    if (paymentMethod === "mpesa") {
      const phoneRegex = /^(?:254|\+254|0)?(7|1)\d{8}$/;
      if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ""))) {
        notify({
          type: "error",
          title: "Invalid Phone Number",
          message: "Please enter a valid Kenyan mobile number (e.g. 0712345678)."
        });
        return;
      }
      // Start STK Push simulation modal
      setModalStep(1);
      setMpesaPin("");
      setShowMpesaModal(true);
    } else {
      // Direct placement for other methods
      await createBackendOrder(null);
    }
  }

  async function submitMpesaPin(e) {
    e.preventDefault();
    if (mpesaPin.length < 4) {
      notify({
        type: "error",
        title: "Invalid PIN",
        message: "Please enter a valid 4-digit M-Pesa PIN."
      });
      return;
    }

    setModalStep(2); // Show processing

    // Simulate STK Push delay
    setTimeout(() => {
      const code = generateTxnCode();
      setTxnCode(code);
      setModalStep(3); // Success step
    }, 2500);
  }

  async function createBackendOrder(mpesaCode = null) {
    setIsSubmitting(true);
    try {
      const notes = mpesaCode ? `M-Pesa Transaction ID: ${mpesaCode} (Paid via ${phoneNumber})` : "";
      await orderService.create({
        deliveryAddress,
        city,
        paymentMethod,
        notes
      });
      await clearCart();
      notify({
        type: "success",
        title: "Order placed",
        message: "Your Racemart order has been saved in the backend."
      });
      navigate("/dashboard");
    } catch (error) {
      notify({
        type: "error",
        title: "Order failed",
        message: error.message || "Something went wrong. Please try again."
      });
    } finally {
      setIsSubmitting(false);
      setShowMpesaModal(false);
    }
  }

  return (
    <section className="checkout-page">
      <div className="checkout-form">
        <h1>Checkout</h1>
        <div className="checkout-card">
          <MapPin size={22} />
          <div>
            <h2>Delivery address</h2>
            <input
              value={deliveryAddress}
              onChange={(event) => setDeliveryAddress(event.target.value)}
              placeholder="Estate, street, or building"
              disabled={isSubmitting}
            />
            <input
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Town or city"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="checkout-card">
          <CreditCard size={22} />
          <div>
            <h2>Payment method</h2>
            <div className="payment-options">
              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "mpesa"}
                  onChange={() => setPaymentMethod("mpesa")}
                  disabled={isSubmitting}
                />
                <span>M-Pesa on checkout</span>
              </label>

              {paymentMethod === "mpesa" && (
                <div className="mpesa-phone-input-group">
                  <label htmlFor="checkoutPhone">M-Pesa Phone Number</label>
                  <div className="phone-input-wrapper">
                    <span className="phone-prefix">+254</span>
                    <input
                      id="checkoutPhone"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="712345678"
                      disabled={isSubmitting}
                    />
                  </div>
                  <small>You will receive a simulated STK Push PIN prompt on checkout.</small>
                </div>
              )}

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                  disabled={isSubmitting}
                />
                <span>Card payment</span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "cash"}
                  onChange={() => setPaymentMethod("cash")}
                  disabled={isSubmitting}
                />
                <span>Pay on delivery</span>
              </label>
            </div>
          </div>
        </div>

        <div className="checkout-card">
          <ShieldCheck size={22} />
          <div>
            <h2>Customer</h2>
            <p>{user.fullName} · {user.email}</p>
          </div>
        </div>

        <button
          className="btn btn-primary btn-wide"
          type="button"
          onClick={handleCheckout}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Processing..." : "Place order"}
        </button>
      </div>
      <CartSummary totals={totals} />

      {/* Simulated Safaricom M-Pesa STK Push Modal */}
      {showMpesaModal && (
        <div className="stk-modal-overlay">
          <div className="stk-modal-box">
            {modalStep === 1 && (
              <form onSubmit={submitMpesaPin} className="stk-form">
                <div className="stk-header">
                  <Smartphone size={24} />
                  <span>SIM Toolkit</span>
                </div>
                <div className="stk-body">
                  <div className="safaricom-badge">M-PESA</div>
                  <p className="stk-prompt-msg">
                    Do you want to pay KES {totals.total.toLocaleString()} to <strong>RACEMART LTD</strong>?
                  </p>
                  <label htmlFor="stkPinInput" className="stk-pin-label">Enter 4-Digit M-Pesa PIN:</label>
                  <input
                    id="stkPinInput"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={mpesaPin}
                    onChange={(e) => setMpesaPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="••••"
                    className="stk-pin-input"
                    autoFocus
                    required
                  />
                </div>
                <div className="stk-actions">
                  <button type="button" className="btn-stk btn-stk-cancel" onClick={() => setShowMpesaModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-stk btn-stk-ok" disabled={mpesaPin.length < 4}>
                    Send
                  </button>
                </div>
              </form>
            )}

            {modalStep === 2 && (
              <div className="stk-processing">
                <Loader2 size={40} className="animate-spin text-mpesa-green" />
                <h3>Sending STK Push...</h3>
                <p>Please check your phone screen for the payment confirmation prompt.</p>
              </div>
            )}

            {modalStep === 3 && (
              <div className="stk-success">
                <CheckCircle size={48} className="text-mpesa-green" />
                <h3>Payment Approved!</h3>
                <p>Transaction ID: <strong className="stk-txn-code">{txnCode}</strong></p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => createBackendOrder(txnCode)}
                >
                  Complete Checkout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
