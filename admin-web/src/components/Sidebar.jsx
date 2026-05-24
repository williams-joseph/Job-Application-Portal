import React from "react";
import { C } from "../constants";

export default function Sidebar({ active, setActive, onLogout, adminName }) {
  const items = [
    { id: "dashboard", label: "Dashboard" },
    { id: "applications", label: "Applications" },
    { id: "positions", label: "Positions" },
    { id: "admins", label: "Admins" },
    { id: "logs", label: "Audit Logs" },
    { id: "settings", label: "Settings" },
  ];
  return (
    <div style={{ width: 220, background: C.sidebar, minHeight: "100vh", display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "20px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div 
          onClick={() => setActive("dashboard")}
          style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
        >
          <div style={{ background: "#fff", padding: "6px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <img src="/logo.png" alt="CCJ" style={{ height: 32, width: "auto", display: "block" }} />
          </div>
          <div>
            <div style={{ color: "#fff", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>Job Applications Management</div>
            <div style={{ color: C.gold, fontSize: 10, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 2 }}>Admin Portal</div>
          </div>
        </div>
        {adminName && <div style={{ marginTop: 12, fontSize: 11, color: "rgba(255,255,255,0.6)" }}>Logged in as <strong style={{ color: "#fff" }}>{adminName}</strong></div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 10px" }}>
        {items.map(item => (
          <button key={item.id} onClick={() => setActive(item.id)}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, background: active === item.id ? C.primary : "transparent", color: "#fff", fontSize: 13, fontWeight: active === item.id ? 700 : 500, fontFamily: "inherit", textAlign: "left", transition: "all 0.15s" }}>
            {item.label}
          </button>
        ))}
      </nav>
      <div style={{ padding: "12px 10px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <button
          onClick={onLogout}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
            background: "transparent",
            color: "#fff",
            fontSize: 13,
            fontWeight: 500,
            fontFamily: "inherit",
            textAlign: "left",
            display: "flex",
            alignItems: "center",
            gap: 10,
            transition: "all 0.2s ease"
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: 0.8 }}
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign Out
        </button>
      </div>
    </div>
  );
}
