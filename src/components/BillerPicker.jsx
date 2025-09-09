// src/components/BillerPicker.jsx
import React, { useEffect, useState } from "react";
import { fetchBillers, fetchBillerCategories } from "../api/billers";

const useDebounced = (v, ms = 300) => {
  const [val, setVal] = useState(v);
  useEffect(() => {
    const id = setTimeout(() => setVal(v), ms);
    return () => clearTimeout(id);
  }, [v, ms]);
  return val;
};

export default function BillerPicker({ value, onChange }) {
  // value: { mode: 'LINK'|'CUSTOM', billerId: number|null }
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const dq = useDebounced(query);

  useEffect(() => {
    fetchBillerCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchBillers({ q: dq || undefined, category: category || undefined })
      .then(setResults)
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [dq, category]);

  return (
    <div className="field">
      <label>Biller</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <select
          value={value?.mode || "LINK"}
          onChange={(e) =>
            onChange({
              ...value,
              mode: e.target.value,
              billerId: e.target.value === "LINK" ? value?.billerId ?? "" : null,
            })
          }
        >
          <option value="LINK">Link to a saved biller</option>
          <option value="CUSTOM">Custom payee (no link)</option>
        </select>

        {value?.mode === "LINK" && (
          <>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c.replaceAll("_", " ")}
                </option>
              ))}
            </select>
            <input
              placeholder="Search billers (type 3+ chars)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ flex: 1, minWidth: 220 }}
            />
          </>
        )}
      </div>

      {value?.mode === "LINK" && (
        <div
          style={{
            marginTop: 8,
            maxHeight: 180,
            overflow: "auto",
            border: "1px solid #eee",
            borderRadius: 8,
          }}
        >
          {loading ? (
            <div style={{ padding: 8, opacity: 0.7 }}>Loading…</div>
          ) : results.length === 0 ? (
            <div style={{ padding: 8, opacity: 0.7 }}>No billers</div>
          ) : (
            results.map((b) => (
              <label
                key={b.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: 8,
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name="biller"
                  checked={String(value?.billerId || "") === String(b.id)}
                  onChange={() => onChange({ mode: "LINK", billerId: b.id })}
                />
                <div style={{ display: "grid" }}>
                  <span style={{ fontWeight: 600 }}>{b.name}</span>
                  <span style={{ fontSize: 12, opacity: 0.8 }}>
                    {b.category}{" "}
                    {b.upiVpa
                      ? `• ${b.upiVpa}`
                      : b.accountNumberMasked
                      ? `• ${b.bankName || ""} ${b.accountNumberMasked}`
                      : ""}
                  </span>
                </div>
                {!b.active && (
                  <span
                    style={{ marginLeft: "auto", fontSize: 12, color: "#b00" }}
                  >
                    inactive
                  </span>
                )}
              </label>
            ))
          )}
        </div>
      )}
    </div>
  );
}
