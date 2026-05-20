import { apiRequest } from "./api";

export async function getProducts(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.category && params.category !== "All") query.set("category", params.category);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  return apiRequest(`/products${suffix}`);
}

export function getProductById(id) {
  return apiRequest(`/products/${id}`);
}

export function createProduct(payload) {
  return apiRequest("/products", {
    method: "POST",
    body: payload
  });
}

export function updateProduct(id, payload) {
  return apiRequest(`/products/${id}`, {
    method: "PATCH",
    body: payload
  });
}

export function deleteProduct(id) {
  return apiRequest(`/products/${id}`, {
    method: "DELETE"
  });
}

export function getProductCategories() {
  return apiRequest("/products/categories");
}

export const products = [];
