// src/components/OtpVerify.jsx
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../api/fetcher";

export default function OtpVerify() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");

  if (!state?.challengeId) {
    return <div style={{padding:24}}>No challenge. Go to login.</div>;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    try {
      const res = await apiFetch("/auth/otp/verify", {
        method: "POST",
        body: JSON.stringify({ challengeId: state.challengeId, code })
      });
      if (!res.ok) { setMsg(await res.text()); return; }
      navigate("/", { replace: true });
    } catch {
      setMsg("Verification failed");
    }
  }

  return (
    <form onSubmit={onSubmit} style={{maxWidth:360, margin:"48px auto"}}>
      <h2>Enter verification code</h2>
      <input className="form-field" value={code} onChange={e=>setCode(e.target.value)} placeholder="6-digit code"/>
      <button className="submit-btn active" type="submit">Verify</button>
      {msg && <div className="error" style={{marginTop:12}}>{msg}</div>}
    </form>
  );
}
