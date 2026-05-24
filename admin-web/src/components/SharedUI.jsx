import React from "react";
import { C } from "../constants";

export const Badge = ({ children, color = C.green }) => (
  <span style={{ 
    display: "inline-block", 
    whiteSpace: "nowrap",
    padding: "2px 10px", 
    borderRadius: 20, 
    fontSize: 11, 
    fontWeight: 700, 
    background: color + "15", 
    color, 
    border: `1px solid ${color}30`,
    letterSpacing: "0.02em"
  }}>
    {children}
  </span>
);

export const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, style }) => {
  const base = { cursor: disabled ? "not-allowed" : "pointer", border: "none", borderRadius: 6, fontWeight: 600, fontFamily: "inherit", transition: "opacity 0.15s", opacity: disabled ? 0.5 : 1, ...style };
  const sizes = { sm: { padding: "5px 12px", fontSize: 12 }, md: { padding: "8px 16px", fontSize: 13 }, lg: { padding: "11px 22px", fontSize: 14 } };
  const variants = {
    primary:  { background: C.primary, color: "#fff" },
    green:    { background: C.green,   color: "#fff" },
    outline:  { background: "transparent", color: C.primary, border: `1.5px solid ${C.primary}` },
    ghost:    { background: "transparent", color: C.muted },
    danger:   { background: "#ef4444", color: "#fff" },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...sizes[size], ...variants[variant] }}>{children}</button>;
};

export const Modal = ({ children, onClose, title, width = 720 }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    onClick={e => e.target === e.currentTarget && onClose()}>
    <div style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: width, maxHeight: "90vh", overflow: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
      <div style={{ padding: "18px 24px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, background: "#fff", zIndex: 1 }}>
        <h2 style={{ margin: 0, fontSize: 17, color: C.text, fontWeight: 700 }}>{title}</h2>
        <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: C.muted, lineHeight: 1 }}>×</button>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  </div>
);

export const FormInput = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>}
    <input style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", border: `1.5px solid ${C.border}`, borderRadius: 6, fontSize: 13, fontFamily: "inherit", color: C.text, outline: "none" }}
      onFocus={e => e.target.style.borderColor = C.primary}
      onBlur={e => e.target.style.borderColor = C.border}
      {...props} />
  </div>
);

export const FormSelect = ({ label, children, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</label>}
    <select style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", border: `1.5px solid ${C.border}`, borderRadius: 6, fontSize: 13, fontFamily: "inherit", color: C.text, outline: "none", background: "#fff" }}
      {...props}>{children}</select>
  </div>
);

export const Spinner = () => (
  <div style={{ textAlign: "center", padding: 48, color: C.muted, fontSize: 14 }}>Loading...</div>
);
