import React, { useState } from "react";
import { C, API } from "../constants";
import { Btn, FormInput } from "./SharedUI";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    if (!email || !pw) { setError("Please enter email and password."); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pw }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Login failed."); return; }
      sessionStorage.setItem("ccj_admin_token", data.token);
      sessionStorage.setItem("ccj_admin_name", data.name);
      onLogin(data.token, data.name);
    } catch {
      setError("Network error. Is the API running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 12, padding: "40px 36px", width: 360, boxShadow: "0 4px 24px rgba(0,0,0,0.1)", border: `1px solid ${C.border}` }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ background: "#fff", padding: "10px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", margin: "0 auto 14px", width: "fit-content" }}>
            <img src="/logo.png" alt="ECOWAS CCJ Logo" style={{ height: 64, width: "auto", display: "block" }} />
          </div>
          <h1 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: C.text }}>Job Applications Management Portal</h1>
          <p style={{ margin: 0, fontSize: 13, color: C.muted }}>ECOWAS Community Court of Justice</p>
        </div>
        <FormInput label="Email" type="email" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} placeholder="admin@courtecowas.org" />
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>Password</label>
          <input type="password" value={pw} onChange={e => { setPw(e.target.value); setError(""); }}
            onKeyDown={e => e.key === "Enter" && handle()}
            placeholder="Enter admin password"
            style={{ width: "100%", boxSizing: "border-box", padding: "10px 13px", border: `1.5px solid ${error ? "#ef4444" : C.border}`, borderRadius: 6, fontSize: 14, fontFamily: "inherit", outline: "none" }} />
          {error && <p style={{ margin: "6px 0 0", fontSize: 12, color: "#ef4444" }}>{error}</p>}
        </div>
        <Btn onClick={handle} size="lg" style={{ width: "100%" }} disabled={loading}>
          {loading ? "Signing in..." : "Sign In →"}
        </Btn>
      </div>
    </div>
  );
}
