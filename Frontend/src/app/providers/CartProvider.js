import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS } from "../config/constants";
import { calculateCartTotals } from "../../features/cart/cartUtils";
import { useAuthContext } from "./AuthProvider";
import { cartService } from "../../services/cartService";

const CartContext = createContext(null);

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.cart)) || [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(items));
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuthContext();
  const [items, setItems] = useState(readCart);
  const [serverTotals, setServerTotals] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setServerTotals(null);
      setItems(readCart());
      return;
    }

    cartService
      .getCart()
      .then((cart) => {
        setItems(cart.items);
        setServerTotals(cart.totals);
      })
      .catch(() => {
        setItems([]);
        setServerTotals(calculateCartTotals([]));
      });
  }, [isAuthenticated]);

  function commit(nextItems) {
    setItems(nextItems);
    if (!isAuthenticated) writeCart(nextItems);
  }

  const value = useMemo(
    () => ({
      items,
      totals: serverTotals || calculateCartTotals(items),
      async addItem(product) {
        if (isAuthenticated) {
          const cart = await cartService.addItem(product.id, 1);
          setItems(cart.items);
          setServerTotals(cart.totals);
          return cart;
        }

        const exists = items.find((item) => item.id === product.id);
        const nextItems = exists
          ? items.map((item) =>
              item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            )
          : [...items, { ...product, quantity: 1 }];
        commit(nextItems);
      },
      async removeItem(productId) {
        if (isAuthenticated) {
          const cart = await cartService.removeItem(productId);
          setItems(cart.items);
          setServerTotals(cart.totals);
          return cart;
        }

        commit(items.filter((item) => item.id !== productId));
      },
      async updateQuantity(productId, quantity) {
        const safeQuantity = Math.max(1, Number(quantity));
        if (isAuthenticated) {
          const cart = await cartService.updateItem(productId, safeQuantity);
          setItems(cart.items);
          setServerTotals(cart.totals);
          return cart;
        }

        commit(
          items.map((item) =>
            item.id === productId ? { ...item, quantity: safeQuantity } : item
          )
        );
      },
      async clearCart() {
        if (isAuthenticated) {
          const cart = await cartService.clearCart();
          setItems(cart.items);
          setServerTotals(cart.totals);
          return cart;
        }

        commit([]);
      }
    }),
    [isAuthenticated, items, serverTotals]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCartContext must be used inside CartProvider");
  return context;
}
