import { apiRequest } from "./api";

export async function getSuppliers() {
  return apiRequest("/suppliers");
}

export async function createSupplier(payload) {
  return apiRequest("/suppliers", {
    method: "POST",
    body: payload
  });
}
