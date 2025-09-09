import client from "./client_tp";

// -------- Users & roles --------
export const adminListUsers = () =>
  client.get("/api/admin/users").then((r) => r.data);

export const adminToggleAdmin = (id, admin) =>
  client
    .put(`/api/admin/users/${id}/toggle-admin`, null, { params: { admin } })
    .then((r) => r.data);

// ✅ FIXED: ensure /api is present
export const adminDeleteUser = (id) =>
  client.delete(`/api/admin/users/${id}`).then((r) => r.data);

// -------- Metrics / overviews --------
export const adminMetrics = () =>
  client.get("/api/admin/payments/metrics").then((r) => r.data);

export const adminAllScheduled = () =>
  client.get("/api/admin/payments/scheduled").then((r) => r.data);

export const adminAllHistory = () =>
  client.get("/api/admin/payments/history").then((r) => r.data);

// -------- Per-user detail --------
export const adminGetUser = (id) =>
  client.get(`/api/admin/users/${id}`).then((r) => r.data);

export const adminGetUserAccounts = (id) =>
  client.get(`/api/admin/users/${id}/accounts`).then((r) => r.data);

export const adminGetUserUpiIds = (id) =>
  client.get(`/api/admin/users/${id}/upi-ids`).then((r) => r.data);

export const adminGetUserScheduled = (id) =>
  client.get(`/api/admin/users/${id}/scheduled`).then((r) => r.data);

export const adminDeleteUserScheduled = (userId, schedId) =>
  client
    .delete(`/api/admin/users/${userId}/scheduled/${schedId}`)
    .then((r) => r.data);
