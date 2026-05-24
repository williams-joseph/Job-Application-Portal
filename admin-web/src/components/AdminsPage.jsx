import React, { useState, useEffect } from "react";
import { C, API } from "../constants";
import { Badge, Btn, Modal, FormInput, FormSelect, Spinner } from "./SharedUI";

export default function AdminsPage({ token, currentAdminName, onLogout }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "admin" });

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = () => {
    fetch(`${API}/auth/admins`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) { onLogout(); throw new Error("Unauthorized"); }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setAdmins(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", email: "", password: "", role: "admin" });
    setShowModal(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({ name: a.name, email: a.email, password: "", role: a.role });
    setShowModal(true);
  };

  const save = async () => {
    if (!form.name || !form.email) return;
    if (!editing && !form.password) { setErrorMsg("Password is required for new admins."); return; }
    
    setSaving(true);
    try {
      const url = editing ? `${API}/auth/admins/${editing.id}` : `${API}/auth/register`;
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.status === 401) { onLogout(); return; }
      if (!res.ok) { setErrorMsg(data.error || "Failed to save admin."); return; }
      
      fetchAdmins();
      setShowModal(false);
    } catch { setErrorMsg("Network error."); }
    finally { setSaving(false); }
  };

  const deleteAdmin = async (id) => {
    if (!window.confirm("Are you sure you want to remove this admin?")) return;
    try {
      const res = await fetch(`${API}/auth/admins/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) { onLogout(); return; }
      if (res.ok) setAdmins(prev => prev.filter(a => a.id !== id));
    } catch { setErrorMsg("Failed to delete admin."); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: C.text }}>Admin Users</h1>
        <Btn onClick={openAdd}>+ Add Admin</Btn>
      </div>

      {loading ? <Spinner /> : (
        <div style={{ background: "#fff", borderRadius: 10, border: `1px solid ${C.border}`, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: C.light }}>
                {["Name", "Email", "Role", "Created", "Actions"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {admins.map(a => (
                <tr key={a.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ padding: "12px 16px", fontWeight: 600, color: C.text }}>{a.name}</td>
                  <td style={{ padding: "12px 16px", color: C.muted }}>{a.email}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <Badge color={a.role === "superadmin" ? C.burgundy : C.navy}>
                      {a.role}
                    </Badge>
                  </td>
                  <td style={{ padding: "12px 16px", color: C.muted }}>
                    {new Date(a.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Btn onClick={() => openEdit(a)} variant="outline" size="sm">Edit</Btn>
                      <Btn onClick={() => deleteAdmin(a.id)} variant="ghost" size="sm" style={{ color: "#ef4444" }} disabled={a.name === currentAdminName}>
                        Remove
                      </Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title={editing ? "Edit Admin" : "Add New Admin"} onClose={() => setShowModal(false)} width={400}>
          <FormInput label="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. John Doe" />
          <FormInput label="Email Address *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="e.g. j.doe@courtecowas.org" />
          <FormInput label={editing ? "Change Password (optional)" : "Password *"} type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" />
          <FormSelect label="Role" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
            <option value="admin">Admin</option>
            <option value="superadmin">Superadmin</option>
          </FormSelect>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn onClick={() => setShowModal(false)} variant="ghost">Cancel</Btn>
            <Btn onClick={save} variant="green" disabled={saving}>{saving ? "Saving..." : "Save Admin"}</Btn>
          </div>
        </Modal>
      )}

      {errorMsg && (
        <Modal title="Admin Notice" onClose={() => setErrorMsg("")} width={400}>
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
