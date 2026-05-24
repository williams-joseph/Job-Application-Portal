import React from "react";
import { C } from "../constants";

export const fontFace = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Source+Sans+3:wght@300;400;500;600&display=swap');`;

export const Label = ({ children, required }) => (
  <label
    style={{
      display: "block",
      fontSize: 11,
      fontWeight: 600,
      color: C.muted,
      marginBottom: 5,
      letterSpacing: "0.06em",
      textTransform: "uppercase",
      fontFamily: "'Source Sans 3', sans-serif",
    }}
  >
    {children}
    {required && <span style={{ color: "#c0392b", marginLeft: 2 }}>*</span>}
  </label>
);

export const inputBase = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 13px",
  border: `1.5px solid ${C.border}`,
  borderRadius: 6,
  fontSize: 14,
  fontFamily: "'Source Sans 3', sans-serif",
  color: C.text,
  background: "#fff",
  outline: "none",
  transition: "border 0.2s",
};

export const Input = ({ style, ...props }) => (
  <input
    style={{ ...inputBase, ...style }}
    onFocus={(e) => (e.target.style.borderColor = C.green)}
    onBlur={(e) => (e.target.style.borderColor = C.border)}
    {...props}
  />
);

export const Select = ({ children, style, ...props }) => (
  <select
    style={{
      ...inputBase,
      appearance: "none",
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23999' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
      backgroundRepeat: "no-repeat",
      backgroundPosition: "right 12px center",
      paddingRight: 32,
      ...style,
    }}
    onFocus={(e) => (e.target.style.borderColor = C.green)}
    onBlur={(e) => (e.target.style.borderColor = C.border)}
    {...props}
  >
    {children}
  </select>
);

export const Textarea = ({ style, ...props }) => (
  <textarea
    style={{ ...inputBase, resize: "vertical", minHeight: 90, ...style }}
    onFocus={(e) => (e.target.style.borderColor = C.green)}
    onBlur={(e) => (e.target.style.borderColor = C.border)}
    {...props}
  />
);

export const Field = ({ label, required, children, half, third }) => {
  const w = half ? "calc(50% - 8px)" : third ? "calc(33.33% - 11px)" : "100%";
  return (
    <div style={{ marginBottom: 18, width: w, minWidth: 180 }}>
      {label && <Label required={required}>{label}</Label>}
      {children}
    </div>
  );
};

export const Row = ({ children }) => (
  <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>{children}</div>
);

export const SectionHeader = ({ number, title, subtitle }) => (
  <div
    style={{
      marginBottom: 24,
      paddingBottom: 12,
      borderBottom: `2px solid ${C.green}`,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          background: C.green,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {number}
      </div>
      <div>
        <h2
          style={{
            margin: 0,
            fontSize: 17,
            fontWeight: 700,
            color: C.green,
            fontFamily: "'Playfair Display', serif",
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            style={{
              margin: "2px 0 0",
              fontSize: 12,
              color: C.muted,
              fontFamily: "'Source Sans 3', sans-serif",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  </div>
);

export const Card = ({ children, style }) => (
  <div
    style={{
      background: "#fff",
      border: `1px solid ${C.border}`,
      borderRadius: 10,
      padding: 24,
      marginBottom: 20,
      ...style,
    }}
  >
    {children}
  </div>
);

export const AddButton = ({ onClick, label }) => (
  <button
    onClick={onClick}
    style={{
      display: "flex",
      alignItems: "center",
      gap: 6,
      padding: "8px 16px",
      background: "transparent",
      border: `1.5px dashed ${C.green}`,
      borderRadius: 6,
      color: C.green,
      fontSize: 13,
      fontWeight: 600,
      cursor: "pointer",
      fontFamily: "'Source Sans 3', sans-serif",
    }}
  >
    <span style={{ fontSize: 18 }}>+</span> {label}
  </button>
);

export const RemoveButton = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{
      padding: "5px 12px",
      background: "transparent",
      border: "1px solid #e74c3c",
      borderRadius: 6,
      color: "#e74c3c",
      fontSize: 12,
      cursor: "pointer",
      fontFamily: "'Source Sans 3', sans-serif",
    }}
  >
    Remove
  </button>
);

export const DraftBadge = ({ savedAt, t }) =>
  savedAt ? (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        background: "#f0faf4",
        border: "1px solid #b2dfc4",
        borderRadius: 20,
        fontSize: 11,
        color: C.green,
      }}
    >
      <span>●</span> {t("autoSaved")} {savedAt}
    </div>
  ) : null;

export const Modal = ({ title, onClose, children, width = 500 }) => (
  <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
    <div style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: width, boxShadow: "0 10px 40px rgba(0,0,0,0.2)", overflow: "hidden", position: "relative", animation: "modalShow 0.3s ease-out" }}>
      <style>{`
        @keyframes modalShow {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div style={{ padding: "18px 24px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", background: C.light }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.primary, fontFamily: "'Playfair Display', serif" }}>{title}</h3>
        <button onClick={onClose} style={{ background: "transparent", border: "none", fontSize: 24, cursor: "pointer", color: C.muted, lineheight: 1 }}>×</button>
      </div>
      <div style={{ padding: 24, maxHeight: "80vh", overflowY: "auto" }}>
        {children}
      </div>
    </div>
  </div>
);
