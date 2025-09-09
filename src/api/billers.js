// src/api/billers.js
import client from "./client_tp";

/** Public biller APIs */
export const fetchBillers = ({ q, category } = {}) =>
  client.get("/api/billers", { params: { q, category } }).then((r) => r.data);

export const fetchBillerCategories = () =>
  client.get("/api/billers/categories").then((r) => r.data);

/** Admin biller APIs */
export const adminListBillers = (params = {}) =>
  client.get("/api/admin/billers", { params }).then((r) => r.data);

export const adminCreateBiller = (body) =>
  client.post("/api/admin/billers", body).then((r) => r.data);

export const adminUpdateBiller = (id, body) =>
  client.put(`/api/admin/billers/${id}`, body).then((r) => r.data);

export const adminDeleteBiller = (id) =>
  client.delete(`/api/admin/billers/${id}`).then((r) => r.data);
