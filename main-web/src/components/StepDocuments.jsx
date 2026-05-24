import React from "react";
import { C } from "../constants";
import { SectionHeader, Card, Field, Textarea } from "./SharedUI";

const ErrorMsg = ({ msg }) =>
  msg ? (
    <div style={{ fontSize: 11, color: "#c53030", marginTop: 6 }}>⚠ {msg}</div>
  ) : null;

export default function StepDocuments({ form, update, errors = {}, t, alertError, lang }) {

  // ── File validation helper ────────────────────────────────────
  const handleFileChange = (field, file, allowedTypes) => {
    if (!file) { update(field, null); return; }

    if (file.size > 5 * 1024 * 1024) {
      alertError("File Alert", "File size must be under 5MB.");
      return;
    }

    if (allowedTypes && !allowedTypes.some((t) => file.type.includes(t) || file.name.toLowerCase().endsWith(t))) {
      alertError("File Alert", "Invalid file type. Please upload a PDF, Word document, JPG, or PNG.");
      return;
    }

    // CV vs cover letter duplicate check
    if (field === "cvFile" && form.coverLetterFile) {
      if (file.name === form.coverLetterFile.name && file.size === form.coverLetterFile.size) {
        alertError("File Alert", "CV and Cover Letter cannot be the same file.");
        return;
      }
    }
    if (field === "coverLetterFile" && form.cvFile) {
      if (file.name === form.cvFile.name && file.size === form.cvFile.size) {
        alertError("File Alert", "CV and Cover Letter cannot be the same file.");
        return;
      }
    }

    update(field, file);
  };

  // ── Generic file upload drop-zone ────────────────────────────
  const FileUpload = ({ label, field, hint, required, accept, allowedTypes }) => {
    const hasError = !!errors[field];
    return (
      <Field label={label} required={required}>
        <div
          style={{
            border: `1.5px dashed ${hasError ? "#fc8181" : form[field] ? C.green : C.border}`,
            borderRadius: 8,
            padding: "20px 16px",
            textAlign: "center",
            background: hasError ? "#fff5f5" : form[field] ? "#f0faf4" : "#fafafa",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
          onClick={() => document.getElementById(`file-${field}`).click()}
        >
          <input
            id={`file-${field}`}
            type="file"
            accept={accept || ".pdf,.doc,.docx"}
            style={{ display: "none" }}
            onChange={(e) => handleFileChange(field, e.target.files[0] || null, allowedTypes)}
          />
          {form[field] ? (
            <div>
              <div style={{ color: C.green, fontSize: 24, marginBottom: 4 }}>✓</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.green }}>{form[field].name}</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                {(form[field].size / 1024).toFixed(0)} KB —{" "}
                {lang === "FR" ? "Cliquez pour remplacer" : lang === "PT" ? "Clique para substituir" : "Click to replace"}
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 28, color: hasError ? "#fc8181" : C.border, marginBottom: 6 }}>⬆</div>
              <div style={{ fontSize: 13, color: "#666" }}>
                {lang === "FR" ? "Cliquez pour télécharger " : lang === "PT" ? "Clique para fazer o upload " : "Click to upload "}
                <strong>{label}</strong>
              </div>
              <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>{hint}</div>
            </div>
          )}
        </div>
        <ErrorMsg msg={t(errors[field])} />
      </Field>
    );
  };

  // ── Cover letter section ──────────────────────────────────────
  const isUploadMode = form.coverLetterMode !== "type";

  const toggleCoverLetterMode = () => {
    const newMode = isUploadMode ? "type" : "upload";
    update("coverLetterMode", newMode);
    // Clear the unused field when switching
    if (newMode === "type") update("coverLetterFile", null);
    else update("coverLetter", "");
  };

  const toggleBtnStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    fontSize: 12,
    fontWeight: 600,
    color: C.primary,
    background: "transparent",
    border: `1px solid ${C.primary}`,
    borderRadius: 6,
    padding: "5px 12px",
    cursor: "pointer",
    marginTop: 8,
    fontFamily: "'Source Sans 3', sans-serif",
    transition: "all 0.15s",
  };

  const coverLetterHasError = !!errors.coverLetterFile || !!errors.coverLetter;

  return (
    <div>
      <SectionHeader
        number={7}
        title={t("documents")}
        subtitle={t("documentsSub")}
      />
      <Card>
        {/* ── CV Upload ── */}
        <FileUpload
          label={t("cv")}
          field="cvFile"
          hint={t("uploadHint")}
          required
          accept=".pdf,.doc,.docx"
        />

        {/* ── Cover Letter (Upload OR Type) ── */}
        <Field label={t("coverLetter")} required>
          {/* Mode tabs */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {[
              { mode: "upload", label: t("coverLetterUpload"), icon: "⬆" },
              { mode: "type",   label: t("coverLetterType"),   icon: "✎" },
            ].map(({ mode, label, icon }) => {
              const active = form.coverLetterMode === mode;
              return (
                <button
                  key={mode}
                  onClick={() => {
                    if (!active) toggleCoverLetterMode();
                  }}
                  style={{
                    flex: 1,
                    padding: "8px 10px",
                    border: `1.5px solid ${active ? C.green : C.border}`,
                    borderRadius: 7,
                    background: active ? "#f0faf4" : "#fafafa",
                    color: active ? C.green : C.muted,
                    fontWeight: active ? 700 : 400,
                    fontSize: 12,
                    cursor: "pointer",
                    fontFamily: "'Source Sans 3', sans-serif",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <span>{icon}</span> {label}
                </button>
              );
            })}
          </div>

          {/* Upload mode */}
          {isUploadMode && (
            <div
              style={{
                border: `1.5px dashed ${coverLetterHasError ? "#fc8181" : form.coverLetterFile ? C.green : C.border}`,
                borderRadius: 8,
                padding: "20px 16px",
                textAlign: "center",
                background: coverLetterHasError ? "#fff5f5" : form.coverLetterFile ? "#f0faf4" : "#fafafa",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onClick={() => document.getElementById("file-coverLetterFile").click()}
            >
              <input
                id="file-coverLetterFile"
                type="file"
                accept=".pdf,.doc,.docx"
                style={{ display: "none" }}
                onChange={(e) => handleFileChange("coverLetterFile", e.target.files[0] || null)}
              />
              {form.coverLetterFile ? (
                <div>
                  <div style={{ color: C.green, fontSize: 24, marginBottom: 4 }}>✓</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.green }}>{form.coverLetterFile.name}</div>
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                    {(form.coverLetterFile.size / 1024).toFixed(0)} KB —{" "}
                    {lang === "FR" ? "Cliquez pour remplacer" : lang === "PT" ? "Clique para substituir" : "Click to replace"}
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 28, color: coverLetterHasError ? "#fc8181" : C.border, marginBottom: 6 }}>⬆</div>
                  <div style={{ fontSize: 13, color: "#666" }}>
                    {lang === "FR" ? "Cliquez pour télécharger " : lang === "PT" ? "Clique para fazer o upload " : "Click to upload "}
                    <strong>{t("coverLetter")}</strong>
                  </div>
                  <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>{t("uploadHint")}</div>
                </div>
              )}
            </div>
          )}

          {/* Type / paste mode */}
          {!isUploadMode && (
            <Textarea
              value={form.coverLetter}
              onChange={(e) => update("coverLetter", e.target.value)}
              placeholder={t("coverLetterPlaceholder")}
              style={{
                minHeight: 200,
                border: `1.5px solid ${coverLetterHasError ? "#fc8181" : C.border}`,
                background: coverLetterHasError ? "#fff5f5" : "#fff",
              }}
            />
          )}

          {coverLetterHasError && (
            <ErrorMsg msg={t(errors.coverLetterFile || errors.coverLetter)} />
          )}
        </Field>

        {/* ── Proof of Nationality (Optional) ── */}
        <div style={{ marginTop: 4 }}>
          <Field label={t("nationalityProof")}>
            <div
              style={{
                border: `1.5px dashed ${form.nationalityProofFile ? C.green : C.border}`,
                borderRadius: 8,
                padding: "20px 16px",
                textAlign: "center",
                background: form.nationalityProofFile ? "#f0faf4" : "#fafafa",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onClick={() => document.getElementById("file-nationalityProofFile").click()}
            >
              <input
                id="file-nationalityProofFile"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                style={{ display: "none" }}
                onChange={(e) =>
                  handleFileChange("nationalityProofFile", e.target.files[0] || null, ["pdf", "jpg", "jpeg", "png"])
                }
              />
              {form.nationalityProofFile ? (
                <div>
                  <div style={{ color: C.green, fontSize: 24, marginBottom: 4 }}>✓</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.green }}>{form.nationalityProofFile.name}</div>
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                    {(form.nationalityProofFile.size / 1024).toFixed(0)} KB —{" "}
                    {lang === "FR" ? "Cliquez pour remplacer" : lang === "PT" ? "Clique para substituir" : "Click to replace"}
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 28, color: C.border, marginBottom: 6 }}>🪪</div>
                  <div style={{ fontSize: 13, color: "#666" }}>
                    {lang === "FR" ? "Cliquez pour télécharger " : lang === "PT" ? "Clique para fazer o upload " : "Click to upload "}
                    <strong>{t("nationalityProof")}</strong>
                  </div>
                  <div style={{ fontSize: 11, color: "#aaa", marginTop: 4, lineHeight: 1.5 }}>
                    {t("nationalityProofHint")}
                  </div>
                </div>
              )}
            </div>
            {form.nationalityProofFile && (
              <button
                onClick={() => update("nationalityProofFile", null)}
                style={{
                  marginTop: 6,
                  fontSize: 11,
                  color: "#c53030",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  fontFamily: "'Source Sans 3', sans-serif",
                }}
              >
                ✕ {lang === "FR" ? "Supprimer" : lang === "PT" ? "Remover" : "Remove"}
              </button>
            )}
          </Field>
        </div>
      </Card>
    </div>
  );
}
