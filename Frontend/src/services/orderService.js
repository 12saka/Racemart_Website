import { apiRequest } from "./api";

export const orderService = {
  all() {
    return apiRequest("/orders");
  },

  mine() {
    return apiRequest("/orders/mine");
  },

  create(payload) {
    return apiRequest("/orders", {
      method: "POST",
      body: payload
    });
  },

  createAdmin(payload) {
    return apiRequest("/orders/admin", {
      method: "POST",
      body: payload
    });
  },

  getById(id) {
    return apiRequest(`/orders/${id}`);
  },

  updateStatus(id, status) {
    return apiRequest(`/orders/${id}/status`, {
      method: "PATCH",
      body: { status }
    });
  }
};
