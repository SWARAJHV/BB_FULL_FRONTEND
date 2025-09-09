// src/components/BillerChooser.jsx
import React, { useEffect, useState } from "react";
import { fetchBillers, fetchBillerCategories } from "../api/billers";

/**
 * value shape:
 * {
 *   mode: 'EXISTING' | 'CUSTOM',
 *   category: '' | 'HOUSE_RENT' | ...,
 *   billerId: string | null
 * }
 */
export default function BillerChooser({ value, onChange }) {
  const [cats, setCats] = useState([]);
  const [billers, setBillers] = useState([]);
  const mode = value?.mode || "EXISTING";
  const category = value?.category || "";
  const billerId = value?.billerId || "";

  // load categories once
  useEffect(() => {
    fetchBillerCategories()
      .then(setCats)
      .catch(() => setCats([]));
  }, []);

  // load billers when category changes (only if mode = EXISTING)
  useEffect(() => {
    if (mode !== "EXISTING" || !category) {
      setBillers([]);
      return;
    }
    fetchBillers({ category })
      .then(setBillers)
      .catch(() => setBillers([]));
  }, [mode, category]);

  const setMode = (m) => {
    if (m === "CUSTOM") {
      onChange({ mode: "CUSTOM", category: "", billerId: null });
    } else {
      onChange({ mode: "EXISTING", category: "", billerId: null });
    }
  };

  const setCategory = (c) => onChange({ mode, category: c, billerId: null });
  const setBiller = (id) => onChange({ mode, category, billerId: id || null });

  return (
    <div className="field">
      <label>Biller</label>

      {/* Step 1: mode */}
      <select value={mode} onChange={(e) => setMode(e.target.value)}>
        <option value="EXISTING">Existing biller</option>
        <option value="CUSTOM">Custom payee</option>
      </select>

      {/* Step 2: category (existing only) */}
      {mode === "EXISTING" && (
        <div className="field" style={{ marginTop: 8 }}>
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">-- Select category --</option>
            {cats.map((c) => (
              <option key={c} value={c}>{c.replaceAll("_", " ")}</option>
            ))}
          </select>
        </div>
      )}

      {/* Step 3: biller (existing only) */}
      {mode === "EXISTING" && category && (
        <div className="field" style={{ marginTop: 8 }}>
          <label>Biller in {category.replaceAll("_", " ")}</label>
          <select value={billerId || ""} onChange={(e) => setBiller(e.target.value)}>
            <option value="">-- Select biller --</option>
            {billers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.upiVpa ? ` • ${b.upiVpa}` :
                  b.accountNumberMasked ? ` • ${b.bankName || ""} ${b.accountNumberMasked}` : ""}
              </option>
            ))}
          </select>
          {billers.length === 0 && (
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
              No billers in this category yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
