import { apiRequest } from "./api";

export function getUsers() {
  return apiRequest("/users");
}

export function getUserById(id) {
  return apiRequest(`/users/${id}`);
}

export function createCustomer(payload) {
  return apiRequest("/users", {
    method: "POST",
    body: payload
  });
}
