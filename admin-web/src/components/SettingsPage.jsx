import React, { useState, useEffect } from "react";
import { C, API } from "../constants";
import { Btn, Spinner, FormInput, FormSelect } from "./SharedUI";

export default function SettingsPage({ token, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [settings, setSettings] = useState({
    smtp_config: {
      host: "",
      port: 587,
      secure: false,
      user: "",
      pass: "",
      from: ""
    }
  });

  useEffect(() => {
    fetch(`${API}/settings`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) { onLogout(); throw new Error("Unauthorized"); }
        return res.json();
      })
      .then(data => {
        if (data.smtp_config) {
          setSettings(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [token]);

  const handleSMTPChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      smtp_config: {
        ...prev.smtp_config,
        [field]: value
      }
    }));
  };

  const saveSMTP = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/settings/smtp`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(settings.smtp_config)
      });
      const data = await res.json();
      if (res.status === 401) { onLogout(); return; }
      if (res.ok) {
        setErrorMsg("SMTP settings updated successfully.");
      } else {
        setErrorMsg(data.error || "Failed to update settings.");
      }
    } catch (err) {
      setErrorMsg("Network error.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 600 }}>
      <h1 style={{ margin: "0 0 24px", fontSize: 22, fontWeight: 700, color: C.text }}>System Settings</h1>
      
      <div style={{ background: "#fff", borderRadius: 10, padding: 24, border: `1px solid ${C.border}`, marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: C.primary, borderBottom: `1px solid ${C.border}`, paddingBottom: 10 }}>
          SMTP Email Configuration
        </h3>
        <p style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>
          Configure the outgoing mail server for application confirmation emails.
        </p>
        
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
          <FormInput 
            label="SMTP Host" 
            value={settings.smtp_config.host} 
            onChange={e => handleSMTPChange("host", e.target.value)} 
            placeholder="e.g. smtp.gmail.com" 
          />
          <FormInput 
            label="Port" 
            type="number"
            value={settings.smtp_config.port} 
            onChange={e => handleSMTPChange("port", parseInt(e.target.value))} 
            placeholder="587" 
          />
        </div>
        
        <FormSelect 
          label="Secure Connection" 
          value={settings.smtp_config.secure ? "true" : "false"}
          onChange={e => handleSMTPChange("secure", e.target.value === "true")}
        >
          <option value="false">No (STARTTLS / Port 587)</option>
          <option value="true">Yes (SSL/TLS / Port 465)</option>
        </FormSelect>
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <FormInput 
            label="SMTP Username / Email" 
            value={settings.smtp_config.user} 
            onChange={e => handleSMTPChange("user", e.target.value)} 
            placeholder="e.g. noreply@domain.com" 
          />
          <FormInput 
            label="SMTP Password" 
            type="password"
            value={settings.smtp_config.pass} 
            onChange={e => handleSMTPChange("pass", e.target.value)} 
            placeholder="••••••••" 
          />
        </div>
        
        <FormInput 
          label="Sender Address (From)" 
          value={settings.smtp_config.from} 
          onChange={e => handleSMTPChange("from", e.target.value)} 
          placeholder="e.g. CCJ Portal <noreply@courtecowas.org>" 
        />
        
        <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
          <Btn onClick={saveSMTP} disabled={saving} variant="green">
            {saving ? "Saving..." : "Save SMTP Settings"}
          </Btn>
        </div>
      </div>

      {errorMsg && (
        <Modal title={errorMsg.includes("successfully") ? "Settings Updated" : "Attention"} onClose={() => setErrorMsg("")} width={400}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>{errorMsg.includes("successfully") ? "✅" : "⚠️"}</div>
            <p style={{ fontSize: 14, color: C.text, lineHeight: 1.5, marginBottom: 24 }}>{errorMsg}</p>
            <Btn variant={errorMsg.includes("successfully") ? "green" : "primary"} onClick={() => setErrorMsg("")}>Dismiss</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
