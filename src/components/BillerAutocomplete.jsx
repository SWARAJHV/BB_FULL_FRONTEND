// src/components/BillerAutocomplete.jsx
import React, { useEffect, useRef, useState } from "react";
import { fetchBillers } from "../api/billers";

const useDebounced = (v, ms = 250) => {
  const [val, setVal] = useState(v);
  useEffect(() => {
    const id = setTimeout(() => setVal(v), ms);
    return () => clearTimeout(id);
  }, [v, ms]);
  return val;
};

/**
 * value shape:
 *   { mode: 'LINK'|'CUSTOM', billerId: number|null, label: string }
 * onChange(nextValue)
 */
export default function BillerAutocomplete({ value, onChange, placeholder = "Start typing a biller…" }) {
  const [query, setQuery] = useState(value?.label || "");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const debounced = useDebounced(query);
  const boxRef = useRef(null);

  // close on click outside
  useEffect(() => {
    const onDocClick = (e) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // fetch suggestions
  useEffect(() => {
    // Always open while typing
    if (document.activeElement === boxRef.current?.querySelector("input")) setOpen(true);

    // fetch only when user typed something (>= 1 char)
    if (!debounced || debounced.trim().length < 1) {
      setItems([]);
      return;
    }
    setLoading(true);
    fetchBillers({ q: debounced.trim() })
      .then((list) => setItems(Array.isArray(list) ? list : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [debounced]);

  // keep input in sync if parent changes externally
  useEffect(() => {
    setQuery(value?.label || "");
  }, [value?.label]);

  const chooseLinked = (b) => {
    onChange({ mode: "LINK", billerId: b.id, label: b.name });
    setQuery(b.name);
    setOpen(false);
  };

  const chooseCustom = () => {
    const label = query.trim();
    if (!label) return;
    onChange({ mode: "CUSTOM", billerId: null, label });
    setOpen(false);
  };

  const clear = () => {
    setQuery("");
    onChange({ mode: "LINK", billerId: null, label: "" });
    setItems([]);
    setOpen(false);
  };

  return (
    <div className="field" ref={boxRef} style={{ position: "relative" }}>
      <label>Biller</label>
      <div style={{ position: "relative" }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
        />
        {query && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear"
            style={{
              position: "absolute",
              right: 8,
              top: 8,
              border: "none",
              background: "transparent",
              cursor: "pointer",
              fontSize: 18,
              lineHeight: 1,
              opacity: 0.6,
            }}
          >
            ×
          </button>
        )}
      </div>

      {open && (
        <div
          style={{
            position: "absolute",
            zIndex: 20,
            left: 0,
            right: 0,
            marginTop: 4,
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 8,
            maxHeight: 260,
            overflow: "auto",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          {/* custom option */}
          {query.trim() && (
            <div
              onMouseDown={(e) => e.preventDefault()}
              onClick={chooseCustom}
              style={{
                padding: "10px 12px",
                cursor: "pointer",
                borderBottom: "1px solid #f1f5f9",
                fontWeight: 500,
              }}
            >
              Use custom payee: “{query.trim()}”
            </div>
          )}

          {/* results */}
          {loading ? (
            <div style={{ padding: 12, opacity: 0.7 }}>Searching…</div>
          ) : items.length === 0 ? (
            <div style={{ padding: 12, opacity: 0.7 }}>No matches</div>
          ) : (
            items.map((b) => (
              <div
                key={b.id}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => chooseLinked(b)}
                style={{
                  padding: "10px 12px",
                  cursor: "pointer",
                  display: "grid",
                  gap: 2,
                }}
              >
                <div style={{ fontWeight: 600 }}>{b.name}</div>
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  {b.category}
                  {b.upiVpa
                    ? ` • ${b.upiVpa}`
                    : b.accountNumberMasked
                    ? ` • ${b.bankName || ""} ${b.accountNumberMasked}`
                    : ""}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
