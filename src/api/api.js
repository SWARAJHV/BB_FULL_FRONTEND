import client from "./client_tp";

/** -------- AUTH -------- */
export const register = (body) =>
  client.post("/auth-tp/register", body).then((r) => r.data);
export const login = (body) =>
  client.post("/auth-tp/login", body).then((r) => r.data);
export const fetchMe = () =>
  client.get("/api/users-tp/me").then((r) => r.data);

/** -------- PAYMENTS (Scheduled) -------- */
export const fetchPayments = () =>
  client.get("/api-tp/payments").then((r) => r.data);
export const fetchPaymentsWithAccounts = () =>
  client.get("/api-tp/payments/with-accounts").then((r) => r.data);
export const createPayment = (p) =>
  client.post("/api-tp/payments", p).then((r) => r.data);
export const updatePayment = (id, p) =>
  client.put(`/api-tp/payments/${id}`, p).then((r) => r.data);
export const deletePayment = (id) =>
  client.delete(`/api-tp/payments/${id}`).then((r) => r.data);

/** -------- REMINDERS -------- */
export const fetchReminders = () =>
  client.get("/api/reminders").then((r) => r.data);
export const createReminder = (payload) =>
  client.post("/api/reminders", payload).then((r) => r.data);
export const deleteReminder = (id) =>
  client.delete(`/api/reminders/${id}`).then((r) => r.data);

/** -------- PAYMENT HISTORY -------- */
export const fetchHistory = (params = {}) =>
  client.get("/api/payment-history", { params }).then((r) => r.data);

export const payNow = ({ scheduledPaymentId, status, debitAccountId }) =>
  client
    .post("/api/payment-history/pay", {
      scheduledPaymentId,
      status,
      debitAccountId,
    })
    .then((r) => r.data);

/** -------- PAYMENT METHODS -------- */
export const getPaymentMethods = () =>
  client.get("/api/payment-methods").then((r) => r.data);
export const getUpiIdsForAccount = (accountId) =>
  client.get(`/api/accounts/${accountId}/upi-ids`).then((r) => r.data);

/** -------- BANK ACCOUNTS -------- */
export const fetchAccounts = () =>
  client.get("/api/bank-accounts").then((r) => r.data);

export const initiateAddBankAccount = (body) =>
  client.post("/api/bank-accounts/initiate-add", body).then((r) => r.data);
export const confirmAddBankAccount = (body) =>
  client.post("/api/bank-accounts/confirm-add", body).then((r) => r.data);

export const updateAccount = (id, body) =>
  client.put(`/api/bank-accounts/${id}`, body).then((r) => r.data);

// ✅ New OTP delete flow
export const initiateDeleteAccount = (body) =>
  client.post("/api/bank-accounts/initiate-delete", body).then((r) => r.data);

export const confirmDeleteAccount = (body) =>
  client.post("/api/bank-accounts/confirm-delete", body).then((r) => r.data);


/** -------- UPI IDs -------- */
export const initiateAddUpiId = (body) =>
  client.post("/api/upi-ids/initiate-add", body).then((r) => r.data);
export const confirmAddUpiId = (body) =>
  client.post("/api/upi-ids/confirm-add", body).then((r) => r.data);

export const createUpiId = (body) =>
  client.post("/api/upi-ids", body).then((r) => r.data);
export const updateUpiId = (id, body) =>
  client.put(`/api/upi-ids/${id}`, body).then((r) => r.data);
export const deleteUpiId = (id) =>
  client.delete(`/api/upi-ids/${id}`).then((r) => r.data);

export const resetUpiPin = (upiId, body) =>
  client.post(`/api/upi-ids/${upiId}/reset-pin`, body).then((r) => r.data);


// ✅ New OTP delete flow for UPI IDs
// OTP delete flow for UPI IDs
export const initiateDeleteUpi = (upiId, body) =>
  client.post(`/api/upi-ids/${upiId}/initiate-delete`, body).then((r) => r.data);

export const confirmDeleteUpi = (upiId, body) =>
  client.post(`/api/upi-ids/${upiId}/confirm-delete`, body).then((r) => r.data);



/** -------- BILLER AND CATEGORIES -------- */
export const searchBillers = (params = {}) =>
  client.get("/api/billers", { params }).then((r) => r.data);

export const listBillerCategories = () =>
  client.get("/api/billers/categories").then((r) => r.data);

/** -------- PAY NOW FLOW -------- */
export const initiatePay = (body) =>
  client.post("/api/payment-history/initiate-pay", body).then((r) => r.data);
export const confirmPay = (body) =>
  client.post("/api/payment-history/confirm-pay", body).then((r) => r.data);

/** -------- PIN + OTP -------- */
export const verifyUpi = (body) =>
  client.post("/api-tp/payments/verify-upi", body).then((r) => r.data);
export const verifyOtpForSchedule = (body) =>
  client.post("/api-tp/payments/verify-otp-for-schedule", body).then((r) => r.data);

// Manual Payment PIN + OTP
export const initiatePaymentAuth = (body) =>
  client.post("/api/payments/initiate-auth", body).then((r) => r.data);
export const confirmPaymentAuth = (body) =>
  client.post("/api/payments/confirm-auth", body).then((r) => r.data);
export const verifyPin = (body) =>
  client.post("/api/payments/verify-pin", body).then((r) => r.data);
