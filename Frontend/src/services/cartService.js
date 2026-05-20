import { apiRequest, toCartItems } from "./api";

export const cartService = {
  async getCart() {
    const cart = await apiRequest("/cart");
    return {
      items: toCartItems(cart),
      totals: cart.totals
    };
  },

  async addItem(productId, quantity = 1) {
    const cart = await apiRequest("/cart/items", {
      method: "POST",
      body: { productId, quantity }
    });
    return {
      items: toCartItems(cart),
      totals: cart.totals
    };
  },

  async updateItem(productId, quantity) {
    const cart = await apiRequest(`/cart/items/${productId}`, {
      method: "PATCH",
      body: { quantity }
    });
    return {
      items: toCartItems(cart),
      totals: cart.totals
    };
  },

  async removeItem(productId) {
    const cart = await apiRequest(`/cart/items/${productId}`, {
      method: "DELETE"
    });
    return {
      items: toCartItems(cart),
      totals: cart.totals
    };
  },

  async clearCart() {
    const cart = await apiRequest("/cart", {
      method: "DELETE"
    });
    return {
      items: toCartItems(cart),
      totals: cart.totals
    };
  }
};
