import React from "react";
import { C } from "../constants";
import { fullName, formatDate } from "../utils";

export default function Dashboard({ positions, applications }) {
  const total = applications.length;
  const now = new Date();
  const activeCount = positions.filter(p => p.status === "active").length;
  const currentlyOpen = positions.filter(p => 
    p.status === "active" && 
    (!p.opens_at || new Date(p.opens_at) <= now) && 
    (!p.closes_at || new Date(p.closes_at) >= now)
  ).length;

  // For dashboard, match applications to positions via position_ids array
  const byPos = positions.map(p => ({
    ...p,
    count: applications.filter(a => (a.position_ids || []).includes(p.id)).length
  }));

  const recent = [...applications]
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
    .slice(0, 5);

  const StatCard = ({ label, value, color, sub }) => (
    <div style={{ background: "#fff", borderRadius: 10, padding: "20px 24px", border: `1px solid ${C.border}`, borderLeft: `4px solid ${color}` }}>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 13, color: C.text, fontWeight: 600, marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>{sub}</div>}
    </div>
  );

  return (
    <div>
      <h1 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 700, color: C.text }}>Dashboard</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Applications" value={total} color={C.primary} />
        <StatCard label="Currently Open" value={currentlyOpen} color={C.green} sub={`${activeCount} active positions total`} />
        <StatCard label="INT Applicants" value={applications.filter(a => a.ecowas_type === "INT").length} color={C.navy} />
        <StatCard label="EXT Applicants" value={applications.filter(a => a.ecowas_type === "EXT").length} color={C.teal} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: `1px solid ${C.border}` }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: C.text }}>Applications by Position</h3>
          {byPos.map(p => (
            <div key={p.id} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
                <span style={{ color: C.text, fontWeight: 500 }}>{p.title}</span>
                <span style={{ color: C.muted }}>{p.count}</span>
              </div>
              <div style={{ height: 6, background: C.border, borderRadius: 3 }}>
                <div style={{ height: 6, background: p.status === "active" ? C.green : C.muted, borderRadius: 3, width: total ? `${(p.count / total) * 100}%` : "0%" }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: "#fff", borderRadius: 10, padding: 20, border: `1px solid ${C.border}` }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: C.text }}>Recent Submissions</h3>
          {recent.length === 0 && <div style={{ fontSize: 13, color: C.muted }}>No submissions yet.</div>}
          {recent.map((app, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{fullName(app)}</div>
              </div>
              <div style={{ fontSize: 11, color: C.muted }}>{formatDate(app.submitted_at)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
