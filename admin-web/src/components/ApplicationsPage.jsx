import React, { useState, useMemo, useEffect } from "react";
import { C, API } from "../constants";
import { Badge, Btn, Spinner, Modal } from "./SharedUI";
import { fullName, formatDate, calcAge, calcExpYears, formatExpStart, exportToExcel, getDisplayPositionCode } from "../utils";
import AppDetailModal from "./AppDetailModal";

export default function ApplicationsPage({ positions, applications, setApplications, fetchApplications, loading, token, onLogout }) {
  const [selectedPos, setSelectedPos] = useState(() => positions[0]?.id || "");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("EXT");
  const [viewApp, setViewApp] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showPurgeModal, setShowPurgeModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [purging, setPurging] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [currentStatus, setCurrentStatus] = useState("active");

  useEffect(() => {
    if ((selectedPos === "all" || !selectedPos) && positions.length > 0) {
      setSelectedPos(positions[0].id);
    }
  }, [positions, selectedPos]);

  const filtered = useMemo(() => {
    return applications.filter(app => {
      if (selectedPos !== "all") {
        if (!(app.position_ids || []).includes(selectedPos)) return false;
      }
      if (typeFilter !== "all" && app.ecowas_type !== typeFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const name = fullName(app).toLowerCase();
        if (!name.includes(q) && !app.nationality?.toLowerCase().includes(q) && !app.email?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [applications, selectedPos, search, typeFilter]);

  const currentPosition = positions.find(p => p.id === selectedPos);

  const toggleStatus = (status) => {
    setCurrentStatus(status);
    fetchApplications(status);
  };

  const handleClearDashboard = async () => {
    setClearing(true);
    try {
      const res = await fetch(`${API}/applications/clear-active`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) { return onLogout(); }
      if (res.ok) {
        setApplications([]); 
        setShowClearModal(false);
        setShowSuccessModal(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg("Failed to clear applications. Error: " + (data.details || data.error || "Unknown"));
      }
    } catch (err) {
      setErrorMsg("Network error: " + err.message);
    } finally {
      setClearing(false);
    }
  };

  const handlePurgeArchive = async () => {
    setPurging(true);
    try {
      const res = await fetch(`${API}/applications/archive`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) { return onLogout(); }
      if (res.ok) {
        setApplications([]);
        setShowPurgeModal(false);
        setErrorMsg("Archive purged successfully!");
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg("Failed to purge archive. Error: " + (data.details || data.error || "Unknown"));
      }
    } catch {
      setErrorMsg("Network error.");
    } finally {
      setPurging(false);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: C.text }}>Applications</h1>
          <div style={{ display: "flex", gap: 4, background: C.border, padding: 3, borderRadius: 8, marginTop: 10, width: "fit-content" }}>
            <button onClick={() => toggleStatus("active")} style={{ padding: "6px 16px", border: "none", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer", background: currentStatus === "active" ? "#fff" : "transparent", color: currentStatus === "active" ? C.primary : C.muted, boxShadow: currentStatus === "active" ? "0 2px 4px rgba(0,0,0,0.05)" : "none", transition: "all 0.2s" }}>
              Active
            </button>
            <button onClick={() => toggleStatus("archived")} style={{ padding: "6px 16px", border: "none", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer", background: currentStatus === "archived" ? "#fff" : "transparent", color: currentStatus === "archived" ? C.primary : C.muted, boxShadow: currentStatus === "archived" ? "0 2px 4px rgba(0,0,0,0.05)" : "none", transition: "all 0.2s" }}>
              Archived
            </button>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: C.light, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 14px" }}>
            <span style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>Current Applications:</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: C.primary }}>{applications.length}</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {currentStatus === "active" && applications.length > 0 && (
              <Btn variant="outline" style={{ borderColor: "#ef4444", color: "#ef4444" }} onClick={() => setShowClearModal(true)}>
                🗑 Clear Dashboard
              </Btn>
            )}
            {currentStatus === "archived" && applications.length > 0 && (
              <Btn variant="outline" style={{ borderColor: "#c53030", color: "#c53030", background: "#fff5f5" }} onClick={() => setShowPurgeModal(true)}>
                💥 Clear Archive Permanently
              </Btn>
            )}
            {filtered.length > 0 && (
              <Btn variant="green" onClick={() => exportToExcel(currentPosition || { code: "ALL", title: "All" }, filtered, positions)}>
                ⬇ Export to Excel ({filtered.length})
              </Btn>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ background: "#fff", borderRadius: 10, padding: 16, border: `1px solid ${C.border}`, marginBottom: 16, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div style={{ flex: 2, minWidth: 180 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 5, textTransform: "uppercase" }}>Search</label>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, nationality, email..." style={{ width: "100%", boxSizing: "border-box", padding: "8px 12px", border: `1.5px solid ${C.border}`, borderRadius: 6, fontSize: 13, fontFamily: "inherit", outline: "none" }} />
        </div>
        <div style={{ flex: 2, minWidth: 180 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 5, textTransform: "uppercase" }}>Position</label>
          <select value={selectedPos} onChange={e => setSelectedPos(e.target.value)}
            style={{ width: "100%", padding: "8px 12px", border: `1.5px solid ${C.border}`, borderRadius: 6, fontSize: 13, fontFamily: "inherit", background: "#fff", outline: "none" }}>
            {positions.map(p => (
              <option key={p.id} value={p.id}>
                {p.title} ({applications.filter(a => (a.position_ids || []).includes(p.id)).length})
              </option>
            ))}
          </select>
        </div>
        <div style={{ minWidth: 130 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 5, textTransform: "uppercase" }}>Type</label>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ width: "100%", padding: "8px 12px", border: `1.5px solid ${C.border}`, borderRadius: 6, fontSize: 13, fontFamily: "inherit", background: "#fff", outline: "none" }}>
            <option value="EXT">EXT</option>
            <option value="INT">INT</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? <Spinner /> : (
        <div style={{ background: "#fff", borderRadius: 10, border: `1px solid ${C.border}`, overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 900 }}>
            <thead>
              <tr style={{ background: C.light }}>
                {["S/N", "Name", "Position(s)", "Gender", "Type", "DOB", "Age", "Nationality", "Exp Start", "Experience", "Submitted", ""].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={12} style={{ padding: 32, textAlign: "center", color: C.muted }}>No {currentStatus} applications found.</td></tr>
              ) : filtered.map((app, i) => {
                const posTitles = (app.position_ids || [])
                  .map(pid => positions.find(p => p.id === pid)?.title || pid)
                  .filter(Boolean).join(", ");
                return (
                  <tr key={app.id} style={{ borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.light}
                    onMouseLeave={e => e.currentTarget.style.background = ""}
                    onClick={() => setViewApp(app)}>
                    <td style={{ padding: "10px 14px", color: C.muted }}>{i + 1}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 600, color: C.text, whiteSpace: "nowrap" }}>{fullName(app)}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 500, color: C.text }}>{posTitles}</td>
                    <td style={{ padding: "10px 14px", color: C.muted }}>{app.gender}</td>
                    <td style={{ padding: "10px 14px" }}><Badge color={app.ecowas_type === "INT" ? C.navy : C.teal}>{app.ecowas_type}</Badge></td>
                    <td style={{ padding: "10px 14px", color: C.muted, whiteSpace: "nowrap" }}>{app.dob ? formatDate(app.dob) : "—"}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 600 }}>{calcAge(app.dob)}</td>
                    <td style={{ padding: "10px 14px", color: C.muted }}>{app.nationality}</td>
                    <td style={{ padding: "10px 14px", color: C.muted, whiteSpace: "nowrap" }}>{formatExpStart(app.experience)}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 600, color: C.green }}>{calcExpYears(app.experience)}</td>
                    <td style={{ padding: "10px 14px", color: C.muted, whiteSpace: "nowrap" }}>{formatDate(app.submitted_at)}</td>
                    <td style={{ padding: "10px 14px" }}>
                      <Btn variant="outline" size="sm" onClick={e => { e.stopPropagation(); setViewApp(app); }}>View</Btn>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showClearModal && (
        <Modal title="Clear Dashboard / Archive Applications" onClose={() => setShowClearModal(false)} width={500}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <h3 style={{ margin: "0 0 12px", color: "#c53030" }}>Are you absolutely sure?</h3>
            <p style={{ fontSize: 14, color: C.text, lineHeight: 1.5, marginBottom: 20 }}>
              This will <strong>Archive</strong> all current active applications to prepare for a new advert period.
            </p>
            <div style={{ background: "#fff5f5", padding: "12px 16px", borderRadius: 8, border: "1px solid #feb2b2", textAlign: "left", marginBottom: 24 }}>
              <p style={{ margin: 0, fontSize: 13, color: "#c53030", fontWeight: 600 }}>
                CRITICAL CHECKLIST:
              </p>
              <ul style={{ margin: "8px 0 0", paddingLeft: 20, fontSize: 12, color: "#c53030" }}>
                <li>Have you exported the current data to Excel?</li>
                <li>Have you downloaded all necessary CVs and documents?</li>
                <li>Is the current recruitment period officially over?</li>
              </ul>
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <Btn variant="ghost" onClick={() => setShowClearModal(false)}>Cancel</Btn>
              <Btn variant="danger" onClick={handleClearDashboard} disabled={clearing}>
                {clearing ? "Archiving..." : "Yes, Archive & Clear Dashboard"}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      {showPurgeModal && (
        <Modal title="PERMANENTLY Clear Archive" onClose={() => setShowPurgeModal(false)} width={500}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>💣</div>
            <h3 style={{ margin: "0 0 12px", color: "#c53030" }}>FINAL WARNING</h3>
            <p style={{ fontSize: 14, color: C.text, lineHeight: 1.5, marginBottom: 20 }}>
              This will <strong>PERMANENTLY DELETE</strong> all archived applications and their related file records from the database. 
              This action <strong>CANNOT BE UNDONE</strong>.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <Btn variant="ghost" onClick={() => setShowPurgeModal(false)}>Cancel</Btn>
              <Btn variant="danger" onClick={handlePurgeArchive} disabled={purging}>
                {purging ? "Purging Archive..." : "Yes, Purge Everything Permanently"}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      {showSuccessModal && (
        <Modal title="Action Successful" onClose={() => setShowSuccessModal(false)} width={400}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div style={{ fontSize: 48, color: C.green, marginBottom: 16 }}>✅</div>
            <h3 style={{ margin: "0 0 10px", color: C.text }}>Dashboard Cleared</h3>
            <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.5, marginBottom: 24 }}>
              All applications have been successfully moved to the <strong>Archive</strong>. You now have a clean slate for new applications.
            </p>
            <Btn variant="green" onClick={() => setShowSuccessModal(false)}>Got it</Btn>
          </div>
        </Modal>
      )}

      {errorMsg && (
        <Modal title={errorMsg.includes("successfully") ? "Success" : "Notification"} onClose={() => setErrorMsg("")} width={400}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>{errorMsg.includes("successfully") ? "✅" : "⚠️"}</div>
            <p style={{ fontSize: 14, color: C.text, lineHeight: 1.5, marginBottom: 24 }}>{errorMsg}</p>
            <Btn variant={errorMsg.includes("successfully") ? "green" : "primary"} onClick={() => setErrorMsg("")}>Dismiss</Btn>
          </div>
        </Modal>
      )}

      {viewApp && (
        <AppDetailModal
          app={viewApp}
          positions={positions}
          onClose={() => setViewApp(null)}
        />
      )}
    </div>
  );
}
