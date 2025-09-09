// src/pages/AdminBillers.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  fetchBillerCategories,
  adminListBillers,
  adminCreateBiller,
  adminUpdateBiller,
  adminDeleteBiller,
} from "../api/billers";

const emptyForm = {
  id: null,
  name: "",
  category: "",
  upiVpa: "",
  accountNumber: "",
  ifsc: "",
  bankName: "",
  notes: "",
  active: true,
};

const isBlank = (s) => !s || !String(s).trim();
const norm = (s) => (isBlank(s) ? "" : String(s).trim());

function validate(form) {
  const e = {};
  if (isBlank(form.name)) e.name = "Name is required";
  if (isBlank(form.category)) e.category = "Category is required";

  const upi = norm(form.upiVpa);
  const acct = norm(form.accountNumber);
  const ifsc = norm(form.ifsc);

  if (isBlank(upi) && (isBlank(acct) || isBlank(ifsc))) {
    e.channel = "Provide either UPI VPA or (Account Number + IFSC)";
  }
  return e;
}

export default function AdminBillers() {
  const [rows, setRows] = useState([]);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  // Load categories
  useEffect(() => {
    fetchBillerCategories()
      .then((c) => setCats(c || []))
      .catch(() => setCats([]));
  }, []);

  const reload = async () => {
    setLoading(true);
    try {
      const data = await adminListBillers({
        q: isBlank(q) ? undefined : q,
        category: isBlank(category) ? undefined : category,
      });
      setRows(data || []);
    } catch {
      toast.error("Failed to load billers");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category]);

  const startCreate = () => {
    setForm(emptyForm);
    setErrors({});
    setOpen(true);
  };

  const startEdit = (b) => {
    setForm({
      id: b.id,
      name: b.name || "",
      category: b.category || "",
      upiVpa: b.upiVpa || "",
      // masked account is read-only in list; admin must re-enter to change
      accountNumber: "",
      ifsc: b.ifsc || "",
      bankName: b.bankName || "",
      notes: b.notes || "",
      active: !!b.active,
    });
    setErrors({});
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const eMap = validate(form);
    setErrors(eMap);
    if (Object.keys(eMap).length) return;

    const payload = {
      name: norm(form.name),
      category: form.category,
      upiVpa: norm(form.upiVpa) || null,
      accountNumber: norm(form.accountNumber) || null,
      ifsc: norm(form.ifsc) || null,
      bankName: norm(form.bankName) || null,
      notes: norm(form.notes) || null,
      active: !!form.active,
    };

    try {
      if (form.id) {
        await adminUpdateBiller(form.id, payload);
        toast.success("Biller updated");
      } else {
        await adminCreateBiller(payload);
        toast.success("Biller created");
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Save failed");
    }
  };

  const onDelete = async (b) => {
    if (!window.confirm(`Delete (soft) biller "${b.name}"?`)) return;
    try {
      await adminDeleteBiller(b.id);
      toast.success("Biller deleted");
      reload();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };

  const headerRight = useMemo(
    () => (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        
        <Link to="/timedpayment/admin" className="btn outline">← Back</Link>
        
      </div>
    ),
    []
  );

  return (
    <div className="page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        {headerRight}
        <h2 style={{ margin: 0 }}>Billers</h2>
        <button className="btn" onClick={startCreate}>+ New Biller</button>
      </div>

      {/* Filters */}
      <div className="card1" style={{ marginTop: 12 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <input
            placeholder="Search by name…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ minWidth: 240 }}
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {cats.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button className="btn outline" onClick={reload}>Refresh</button>
        </div>
      </div>

      {/* List */}
      <div className="card1" style={{ marginTop: 12 }}>
        <h3 style={{ marginTop: 0 }}>Results</h3>
        {loading ? (
          <p style={{ opacity: 0.8 }}>Loading…</p>
        ) : rows.length === 0 ? (
          <p style={{ opacity: 0.8 }}>No billers</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>UPI</th>
                <th>Account</th>
                <th>IFSC</th>
                <th>Bank</th>
                <th>Active</th>
                <th style={{ width: 160 }}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td>{b.name}</td>
                  <td>{b.category}</td>
                  <td>{b.upiVpa || "-"}</td>
                  <td>{b.accountNumberMasked || "-"}</td>
                  <td>{b.ifsc || "-"}</td>
                  <td>{b.bankName || "-"}</td>
                  <td>{b.active ? "Yes" : "No"}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                      <button className="btn" onClick={() => startEdit(b)}>Edit</button>
                      <button className="btn danger" onClick={() => onDelete(b)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {open && (
        <div className="modall-overlay">
          <div className="modal-card">
            <h3 style={{ marginTop: 0 }}>{form.id ? "Edit Biller" : "New Biller"}</h3>
            <form onSubmit={submit} className="modal-form">

              <div className="field">
                <label>Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                {errors.name && <span className="error">{errors.name}</span>}
              </div>

              <div className="field">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="">-- Select --</option>
                  {cats.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {errors.category && <span className="error">{errors.category}</span>}
              </div>

              <div className="field">
                <label>UPI VPA</label>
                <input
                  placeholder="name@bank"
                  value={form.upiVpa}
                  onChange={(e) => setForm({ ...form, upiVpa: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Account Number</label>
                <input
                  value={form.accountNumber}
                  onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                />
              </div>

              <div className="field">
                <label>IFSC</label>
                <input
                  value={form.ifsc}
                  onChange={(e) => setForm({ ...form, ifsc: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Bank Name</label>
                <input
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Active</label>
                <select
                  value={form.active ? "true" : "false"}
                  onChange={(e) => setForm({ ...form, active: e.target.value === "true" })}
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>

              {errors.channel && (
                <div className="error" style={{ marginTop: 4 }}>{errors.channel}</div>
              )}

              <div className="actions">
                <button type="button" className="btn outline" onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button className="btn">{form.id ? "Save Changes" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
