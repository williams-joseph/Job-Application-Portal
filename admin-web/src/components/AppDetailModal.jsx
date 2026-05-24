import React, { useState, useEffect } from "react";
import { C, API } from "../constants";
import { Badge, Btn, Modal, Spinner } from "./SharedUI";
import { fullName, formatDate, calcAge, calcExpYears } from "../utils";

export default function AppDetailModal({ app, positions, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/applications/${app.id}`)
      .then(res => res.json())
      .then(data => { setDetail(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [app.id]);

  const a = detail || app;
  const experience = a.experience || [];
  const education = a.education || [];
  const qualifications = a.qualifications || [];
  const languages = a.languages || [];
  const refs = a.references || a.referees || [];
  const files = a.files || [];

  // Find position titles from position_ids
  const positionTitles = (a.position_ids || [])
    .map(pid => positions.find(p => p.id === pid)?.title || pid)
    .join(", ");

  const Section = ({ title, children }) => (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 700, color: C.primary, textTransform: "uppercase", letterSpacing: "0.08em", paddingBottom: 6, borderBottom: `1px solid ${C.border}` }}>{title}</h3>
      {children}
    </div>
  );
  const InfoRow = ({ label, value }) => value ? (
    <div style={{ display: "flex", gap: 12, marginBottom: 7, fontSize: 13 }}>
      <span style={{ minWidth: 160, color: C.muted, flexShrink: 0 }}>{label}</span>
      <span style={{ color: C.text, fontWeight: 500 }}>{value}</span>
    </div>
  ) : null;

  return (
    <Modal title={`${fullName(a)} — Application Detail`} onClose={onClose} width={780}>
      {loading ? <Spinner /> : (
        <>
          {/* Header strip */}
          <div style={{ display: "flex", gap: 16, padding: "14px 18px", background: C.light, borderRadius: 8, marginBottom: 20, alignItems: "center" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
              {(a.first_name || a.firstName || "?")[0]}{(a.family_name || a.familyName || "?")[0]}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16, color: C.text }}>{fullName(a)}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{formatDate(a.submitted_at)}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Applied for: {positionTitles}</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Badge color={a.ecowas_type === "INT" ? C.navy : C.teal}>{a.ecowas_type}</Badge>
              <Badge color={C.green}>Age {calcAge(a.dob)}</Badge>
              <Badge color={C.orange}>{calcExpYears(experience)} exp</Badge>
            </div>
          </div>

          <Section title="Personal Information">
            <InfoRow label="Full Name" value={fullName(a)} />
            <InfoRow label="Gender" value={a.gender} />
            <InfoRow label="Date of Birth" value={a.dob ? formatDate(a.dob) : "—"} />
            <InfoRow label="Nationality" value={a.nationality} />
            <InfoRow label="Applicant Type" value={a.ecowas_type === "INT" ? `Internal — ${a.ecowas_institution}` : "External"} />
            <InfoRow label="Email" value={a.email} />
            <InfoRow label="Mobile" value={a.mobile} />
            <InfoRow label="Address" value={[a.address, a.city, a.country_of_residence].filter(Boolean).join(", ")} />
          </Section>

          {languages.filter(l => l.spoken || l.read).length > 0 && (
            <Section title="Language Skills">
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: C.light }}>
                    {["Language", "Spoken", "Read", "Written", "Understanding"].map(h => (
                      <th key={h} style={{ padding: "7px 10px", textAlign: "left", fontWeight: 600, color: C.muted, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {languages.filter(l => l.spoken || l.read).map((l, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "7px 10px", fontWeight: 600 }}>{l.lang}</td>
                      {["spoken", "read", "written", "understanding"].map(s => (
                        <td key={s} style={{ padding: "7px 10px", color: C.muted }}>{l[s] || "—"}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Section>
          )}

          {education.filter(e => e.level).length > 0 && (
            <Section title="Education">
              {education.filter(e => e.level).map((e, i) => (
                <div key={i} style={{ padding: "8px 12px", background: C.light, borderRadius: 6, marginBottom: 8, fontSize: 13 }}>
                  <span style={{ fontWeight: 600 }}>{e.level}</span>
                  {e.field && <span style={{ color: C.muted }}> · {e.field}</span>}
                  {e.institution && <span style={{ color: C.muted }}> · {e.institution}</span>}
                  {e.year && <span style={{ color: C.primary, fontWeight: 600 }}> ({e.year})</span>}
                </div>
              ))}
            </Section>
          )}

          {qualifications.filter(q => q.title).length > 0 && (
            <Section title="Professional Qualifications">
              {qualifications.filter(q => q.title).map((q, i) => (
                <div key={i} style={{ padding: "8px 12px", background: C.light, borderRadius: 6, marginBottom: 8, fontSize: 13 }}>
                  <span style={{ fontWeight: 600 }}>{q.title}</span>
                  {q.centre && <span style={{ color: C.muted }}> · {q.centre}</span>}
                  {q.year && <span style={{ color: C.primary, fontWeight: 600 }}> ({q.year})</span>}
                </div>
              ))}
            </Section>
          )}

          {experience.filter(e => e.employer).length > 0 && (
            <Section title={`Professional Experience · ${calcExpYears(experience)} total`}>
              {experience.filter(e => e.employer).map((e, i) => (
                <div key={i} style={{ padding: "12px 14px", border: `1px solid ${C.border}`, borderRadius: 8, marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{e.employer}</span>
                    <span style={{ fontSize: 12, color: C.muted }}>{e.startDate} — {e.endDate}</span>
                  </div>
                  <Badge color={C.teal}>{e.type}</Badge>
                  {e.duties && <p style={{ margin: "8px 0 0", fontSize: 12, color: C.muted, lineHeight: 1.6 }}>{e.duties}</p>}
                </div>
              ))}
            </Section>
          )}

          {refs.filter(r => r.name).length > 0 && (
            <Section title="References">
              {refs.filter(r => r.name).map((r, i) => (
                <div key={i} style={{ fontSize: 13, padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                  <span style={{ fontWeight: 600 }}>{r.name}</span>
                  {r.jobTitle && <span style={{ color: C.muted }}>, {r.jobTitle}</span>}
                  {r.business && <span style={{ color: C.muted }}> · {r.business}</span>}
                  {r.email && <span style={{ color: C.primary }}> · {r.email}</span>}
                  {r.mobile && <span style={{ color: C.muted }}> · {r.mobile}</span>}
                </div>
              ))}
            </Section>
          )}

          {a.covering_letter && (
            <Section title="Cover Letter">
              <p style={{ fontSize: 13, color: C.text, lineHeight: 1.7, margin: 0, padding: "12px 14px", background: C.light, borderRadius: 6 }}>{a.covering_letter}</p>
            </Section>
          )}

          <Section title="Documents">
            {files.length === 0 ? (
              <div style={{ fontSize: 13, color: C.muted }}>No files uploaded.</div>
            ) : (
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {files.map((f, i) => (
                  <div key={i} style={{ flex: "1 1 200px", padding: "12px 16px", border: `1.5px solid ${C.border}`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>
                        {f.file_type === "cv"
                          ? "Curriculum Vitae"
                          : f.file_type === "nationality_proof"
                          ? "Proof of Nationality"
                          : "Cover Letter"}
                      </div>
                      <div style={{ fontSize: 11, color: C.muted }}>{f.file_name}</div>
                    </div>
                    <a href={`${API.replace("/api", "")}/uploads/${f.file_path.split("\\").pop().split("/").pop()}`} target="_blank" rel="noreferrer">
                      <Btn variant="outline" size="sm">⬇ Download</Btn>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </>
      )}
    </Modal>
  );
}
