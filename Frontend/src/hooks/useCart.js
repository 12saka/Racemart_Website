import { useCartContext } from "../app/providers/CartProvider";

export default function useCart() {
  return useCartContext();
}
