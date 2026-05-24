import React, { useState } from "react";
import { C, API } from "../constants";
import { Badge, Btn, Modal, FormInput, FormSelect } from "./SharedUI";

export default function PositionsPage({ positions, setPositions, token, onLogout }) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null); // position object to delete
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [validationMsg, setValidationMsg] = useState("");
  const [form, setForm] = useState({ title: "", code: "", status: "active", opens_at: "", closes_at: "" });

  const formatDateForInput = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ title: "", code: "", status: "active", opens_at: "", closes_at: "" });
    setValidationMsg("");
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      title: p.title,
      code: p.code,
      status: p.status,
      opens_at: formatDateForInput(p.opens_at),
      closes_at: formatDateForInput(p.closes_at),
    });
    setValidationMsg("");
    setShowModal(true);
  };

  const save = async (e) => {
    e.stopPropagation();
    if (!form.title.trim() || !form.code.trim()) {
      setValidationMsg("Please fill in all required fields: Title and Code.");
      return;
    }
    setValidationMsg("");
    setSaving(true);
    try {
      const url = editing ? `${API}/positions/${editing.id}` : `${API}/positions`;
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) { onLogout(); return; }
      if (!res.ok) { setErrorMsg(data.error || "Failed to save position."); return; }
      if (editing) {
        setPositions(prev => prev.map(p => p.id === editing.id ? data : p));
      } else {
        setPositions(prev => [...prev, data]);
      }
      setShowModal(false);
      setSuccessMsg(editing ? `Position "${data.title}" updated successfully.` : `Position "${data.title}" added successfully.`);
    } catch (err) {
      setErrorMsg("Network error: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeletingId(confirmDelete.id);
    try {
      const res = await fetch(`${API}/positions/${confirmDelete.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) { onLogout(); return; }
      if (!res.ok) { setErrorMsg(data.error || "Failed to delete position."); return; }
      setPositions(prev => prev.filter(p => p.id !== confirmDelete.id));
      setConfirmDelete(null);
      setSuccessMsg(`Position "${confirmDelete.title}" has been deleted.`);
    } catch (err) {
      setErrorMsg("Network error: " + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const toggleStatus = async (p) => {
    const newStatus = p.status === "active" ? "closed" : "active";
    try {
      const res = await fetch(`${API}/positions/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.status === 401 || res.status === 403) { onLogout(); return; }
      if (res.ok) {
        setPositions(prev => prev.map(x => x.id === p.id ? { ...x, status: newStatus } : x));
      } else {
        setErrorMsg("Failed to update status.");
      }
    } catch { setErrorMsg("Failed to update status. Please check your connection."); }
  };

  const getScheduleStatus = (p) => {
    const now = new Date();
    const opens = p.opens_at ? new Date(p.opens_at) : null;
    const closes = p.closes_at ? new Date(p.closes_at) : null;
    if (p.status === "closed") return { label: "Manually Closed", color: C.muted };
    if (closes && now > closes) return { label: "Deadline Passed", color: "#ef4444" };
    if (opens && now < opens) return { label: "Scheduled", color: C.teal };
    return { label: "Open", color: C.green };
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: C.text }}>Positions</h1>
        <Btn onClick={openAdd}>+ Add Position</Btn>
      </div>

      <div style={{ background: "#fff", borderRadius: 10, border: `1px solid ${C.border}`, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: C.light }}>
              {["Position Title", "Code", "Schedule Status", "Opens At", "Closes At", "Status", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {positions.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: C.muted }}>No positions found. Click "+ Add Position" to create one.</td></tr>
            ) : positions.map(p => (
              <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: "12px 16px", fontWeight: 600, color: C.text }}>{p.title}</td>
                <td style={{ padding: "12px 16px" }}>
                  <code style={{ background: C.light, padding: "2px 6px", borderRadius: 4, fontSize: 12, color: C.navy }}>{p.code}</code>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  {(() => { const s = getScheduleStatus(p); return <Badge color={s.color}>{s.label}</Badge>; })()}
                </td>
                <td style={{ padding: "12px 16px", color: C.muted, fontSize: 12 }}>
                  {p.opens_at ? new Date(p.opens_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : "Immediate"}
                </td>
                <td style={{ padding: "12px 16px", color: C.muted, fontSize: 12 }}>
                  {p.closes_at ? new Date(p.closes_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : "No Deadline"}
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <Badge color={p.status === "active" ? C.green : C.muted}>{p.status === "active" ? "Active" : "Closed"}</Badge>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "nowrap" }}>
                    <Btn onClick={() => openEdit(p)} variant="outline" size="sm">Edit</Btn>
                    <Btn onClick={() => toggleStatus(p)} variant="ghost" size="sm" style={{ color: p.status === "active" ? "#ef4444" : C.green }}>
                      {p.status === "active" ? "Close" : "Reopen"}
                    </Btn>
                    <Btn onClick={() => setConfirmDelete(p)} variant="ghost" size="sm" style={{ color: "#ef4444" }}>
                      Delete
                    </Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <Modal title={editing ? "Edit Position" : "Add New Position"} onClose={() => setShowModal(false)} width={480}>
          <FormInput label="Position Title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Legal Officer" />
          <FormInput label="Position Code *" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. LEGAL_26EXT" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <FormInput label="Opening Date (Optional)" type="datetime-local" value={form.opens_at} onChange={e => setForm(f => ({ ...f, opens_at: e.target.value }))} />
            <FormInput label="Closing Date (Optional)" type="datetime-local" value={form.closes_at} onChange={e => setForm(f => ({ ...f, closes_at: e.target.value }))} />
          </div>
          <p style={{ marginTop: -8, marginBottom: 12, fontSize: 11, color: C.muted }}>If no dates are set, the position opens immediately with no deadline.</p>
          <FormSelect label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="active">Active (Visible if within schedule)</option>
            <option value="closed">Closed (Always hidden)</option>
          </FormSelect>

          {validationMsg && (
            <div style={{ background: "#fff5f5", border: "1px solid #feb2b2", borderRadius: 6, padding: "10px 14px", marginBottom: 12, fontSize: 13, color: "#c53030", display: "flex", alignItems: "center", gap: 8 }}>
              <span>⚠️</span> {validationMsg}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn onClick={e => { e.stopPropagation(); setShowModal(false); }} variant="ghost">Cancel</Btn>
            <Btn onClick={save} variant="green" disabled={saving}>
              {saving ? "Saving..." : (editing ? "Update Position" : "Save Position")}
            </Btn>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <Modal title="Delete Position" onClose={() => setConfirmDelete(null)} width={440}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🗑️</div>
            <h3 style={{ margin: "0 0 10px", color: "#c53030" }}>Delete "{confirmDelete.title}"?</h3>
            <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.6, marginBottom: 8 }}>
              This will permanently remove the position from the system.
            </p>
            <p style={{ fontSize: 13, color: "#c53030", fontWeight: 600, marginBottom: 24 }}>
              ⚠️ This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <Btn variant="ghost" onClick={() => setConfirmDelete(null)}>Cancel</Btn>
              <Btn variant="danger" onClick={handleDelete} disabled={!!deletingId}>
                {deletingId ? "Deleting..." : "Yes, Delete Position"}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Success Modal */}
      {successMsg && (
        <Modal title="Success" onClose={() => setSuccessMsg("")} width={400}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
            <p style={{ fontSize: 14, color: C.text, lineHeight: 1.5, marginBottom: 24 }}>{successMsg}</p>
            <Btn variant="green" onClick={() => setSuccessMsg("")}>Got it</Btn>
          </div>
        </Modal>
      )}

      {/* Error Modal */}
      {errorMsg && (
        <Modal title="System Notice" onClose={() => setErrorMsg("")} width={400}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
            <p style={{ fontSize: 14, color: C.text, lineHeight: 1.5, marginBottom: 24 }}>{errorMsg}</p>
            <Btn variant="primary" onClick={() => setErrorMsg("")}>Dismiss</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
