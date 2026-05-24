import React, { useState, useEffect } from "react";
import { C, API } from "../constants";
import { Spinner } from "./SharedUI";
import { formatDate } from "../utils";

export default function LogsPage({ token, onLogout }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/auth/audit-logs`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) { onLogout(); throw new Error("Unauthorized"); }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setLogs(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  const ActionBadge = ({ action }) => {
    let color = C.muted;
    if (action.includes("CREATED")) color = C.green;
    if (action.includes("DELETED") || action.includes("CLOSED") || action.includes("PURGED")) color = "#ef4444";
    if (action.includes("LOGIN")) color = C.primary;
    if (action.includes("VIEWED")) color = C.teal;
    if (action.includes("ARCHIVE") || action.includes("CLEARED")) color = C.navy;

    return (
      <span style={{ 
        display: "inline-block",
        whiteSpace: "nowrap",
        padding: "2px 8px", 
        borderRadius: 4, 
        fontSize: 10, 
        fontWeight: 700, 
        background: color + "12", 
        color, 
        border: `1px solid ${color}25`,
        textTransform: "uppercase",
        letterSpacing: "0.02em"
      }}>
        {action.replace(/_/g, " ")}
      </span>
    );
  };

  return (
    <div>
      <h1 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 700, color: C.text }}>Audit Logs</h1>
      
      {loading ? <Spinner /> : (
        <div style={{ background: "#fff", borderRadius: 10, border: `1px solid ${C.border}`, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.light }}>
                {["Timestamp", "Admin", "Action", "Details", "IP Address"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: 32, textAlign: "center", color: C.muted }}>No logs found.</td></tr>
              ) : logs.map((log) => (
                <tr key={log.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "12px 16px", color: C.muted, whiteSpace: "nowrap" }}>
                    {new Date(log.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontWeight: 600, color: C.text }}>{log.admin_name}</div>
                    <div style={{ fontSize: 11, color: C.muted }}>{log.admin_email}</div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <ActionBadge action={log.action} />
                  </td>
                  <td style={{ padding: "12px 16px", color: C.text }}>{log.details}</td>
                  <td style={{ padding: "12px 16px", color: C.muted, fontSize: 11 }}>{log.ip_address || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
