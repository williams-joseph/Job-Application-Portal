import React, { useState, useEffect, useCallback } from "react";
import {
  C,
  API_BASE,
  DRAFT_KEY,
  steps as stepConfigs,
  EMPTY_FORM,
} from "./constants";
import { fontFace, DraftBadge, Modal } from "./components/SharedUI";
import { translations } from "./translations";

import StepPosition from "./components/StepPosition";
import StepPersonal from "./components/StepPersonal";
import StepLanguages from "./components/StepLanguages";
import StepEducation from "./components/StepEducation";
import StepExperience from "./components/StepExperience";
import StepReferences from "./components/StepReferences";
import StepDocuments from "./components/StepDocuments";
import StepReview from "./components/StepReview";
import SuccessScreen from "./components/SuccessScreen";

// ─── STEP VALIDATORS ─────────────────────────────────────────────
function validateStep(step, form) {
  const errors = {};
  switch (step) {
    case 1:
      if (form.positions.length === 0)
        errors.positions = "err_position";
      break;
    case 2:
      if (!form.ecowasType) errors.ecowasType = "err_type";
      if (form.ecowasType === "INT" && !form.ecowasInstitution)
        errors.ecowasInstitution = "err_institution";
      if (!form.firstName.trim()) errors.firstName = "err_firstName";
      if (!form.familyName.trim())
        errors.familyName = "err_familyName";
      if (!form.gender) errors.gender = "err_gender";
      if (!form.dob) errors.dob = "err_dob";
      if (!form.nationality.trim())
        errors.nationality = "err_nationality";
      if (!form.address.trim()) errors.address = "err_address";
      if (!form.city.trim()) errors.city = "err_city";
      if (!form.countryOfResidence.trim())
        errors.countryOfResidence = "err_country";
      if (!form.email.trim()) errors.email = "err_email";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errors.email = "err_email_invalid";
      if (!form.mobile.trim()) errors.mobile = "err_mobile";
      break;
    case 3: {
      let allThreeFull = true;
      let hasIncomplete = false;

      form.languages.forEach((l) => {
        const skills = [l.spoken, l.read, l.written, l.understanding];
        const filledCount = skills.filter(Boolean).length;
        if (filledCount < 4) {
          allThreeFull = false;
          if (filledCount > 0) {
            hasIncomplete = true;
          }
        }
      });

      if (!allThreeFull) {
        if (hasIncomplete) {
          errors.languages = "err_languages_incomplete";
        } else {
          errors.languages = "err_languages_all_required";
        }
      }
      break;
    }
    case 4:
      if (!form.education[0]?.level)
        errors.education = "err_education";
      break;
    case 5:
      if (!form.experience[0]?.employer)
        errors.experience = "err_experience";
      break;
    case 6:
      if (!form.references[0]?.name)
        errors.references = "err_references";
      form.references.forEach((ref, i) => {
        if (ref.name && !ref.email)
          errors[`ref_${i}_email`] = "err_email";
        if (ref.name && !ref.mobile)
          errors[`ref_${i}_mobile`] = "err_mobile";
        // Check if reference email matches applicant email
        if (ref.email && form.email && ref.email.toLowerCase() === form.email.toLowerCase()) {
          errors[`ref_${i}_email_dup`] = "err_email_dup";
        }
        // Check if reference mobile matches applicant mobile
        if (
          ref.mobile && form.mobile &&
          ref.mobile.replace(/\s/g, "") === form.mobile.replace(/\s/g, "")
        ) {
          errors[`ref_${i}_mobile_dup`] = "err_mobile_dup";
        }
      });
      break;
    case 7:
      if (!form.cvFile) errors.cvFile = "err_cv";
      // Cover letter: must provide either a file OR typed text
      if (!form.coverLetterFile && !form.coverLetter?.trim())
        errors.coverLetterFile = "err_coverLetter";
      // Duplicate file check (CV vs cover letter)
      if (form.cvFile && form.coverLetterFile) {
        if (
          form.cvFile.name === form.coverLetterFile.name &&
          form.cvFile.size === form.coverLetterFile.size
        ) {
          errors.duplicateFile = "err_duplicateFile";
        }
      }
      break;
    default:
      break;
  }
  return errors;
}

// ─── FORM SANITIZATION ───────────────────────────────────────────
function cleanForm(data) {
  const f = data || {};
  return {
    ...EMPTY_FORM,
    ...f,
    // Ensure all array fields are actual arrays to prevent .map() crashes
    positions: Array.isArray(f.positions) ? f.positions : [],
    languages: Array.isArray(f.languages) ? f.languages : EMPTY_FORM.languages,
    education: Array.isArray(f.education) ? f.education : EMPTY_FORM.education,
    experience: Array.isArray(f.experience) ? f.experience : EMPTY_FORM.experience,
    references: Array.isArray(f.references) ? f.references : EMPTY_FORM.references,
    qualifications: Array.isArray(f.qualifications) ? f.qualifications : EMPTY_FORM.qualifications,
    // Reset file objects as they can't be stored in localStorage
    cvFile: null,
    coverLetterFile: null,
    nationalityProofFile: null,
    coverLetterMode: f.coverLetterMode || "upload",
    coverLetter: f.coverLetter || "",
  };
}



// ─── APP COMPONENT ───────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(1);
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem("ccj_lang");
    if (saved && (saved === "EN" || saved === "FR" || saved === "PT")) return saved;
    return "EN";
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [positions, setPositions] = useState([]);
  const [positionsLoading, setPositionsLoading] = useState(true);
  const [stepErrors, setStepErrors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalText, setModalText] = useState("");
  const [draftSavedAt, setDraftSavedAt] = useState(null);

  const handleLangChange = (newLang) => {
    setLang(newLang);
    try {
      localStorage.setItem("ccj_lang", newLang);
    } catch (e) {
      console.warn("Could not save language preference:", e);
    }
  };

  const t = useCallback((key) => {
    const locale = translations[lang] || translations["EN"] || {};
    return locale[key] || (translations["EN"] ? translations["EN"][key] : null) || key;
  }, [lang]);

  useEffect(() => {
    document.documentElement.lang = lang.toLowerCase();
  }, [lang]);

  const alertError = (title, text) => {
    setModalTitle(title);
    setModalText(text);
    setShowModal(true);
  };

  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        return cleanForm(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Draft failed to load:", e);
    }
    return EMPTY_FORM;
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/positions/active`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) {
          setPositionsLoading(false);
          return;
        }
        setPositions(data);
        setPositionsLoading(false);

        // Sync drafted positions with currently active ones
        setForm((f) => {
          const activeCodes = new Set(data.map((p) => p.code));
          const validPositions = f.positions.filter((p) => activeCodes.has(p.code));
          if (validPositions.length !== f.positions.length) {
            return { ...f, positions: validPositions };
          }
          return f;
        });
      })
      .catch(() => setPositionsLoading(false));
  }, []);

  // Clear errors for a field when user updates it
  useEffect(() => {
    if (Object.keys(stepErrors).length > 0) {
      setStepErrors(validateStep(step, form));
    }
  }, [form]);

  const saveDraft = useCallback((data) => {
    try {
      const { cvFile, coverLetterFile, nationalityProofFile, ...saveable } = data;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(saveable));
      const now = new Date();
      setDraftSavedAt(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      );
    } catch {}
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => saveDraft(form), 800);
    return () => clearTimeout(timer);
  }, [form, saveDraft]);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const updateArr = (key, idx, field, value) => {
    setForm((f) => {
      const arr = [...f[key]];
      arr[idx] = { ...arr[idx], [field]: value };
      return { ...f, [key]: arr };
    });
  };

  const addItem = (key, template) =>
    setForm((f) => ({ ...f, [key]: [...f[key], { ...template }] }));
  const removeItem = (key, idx) =>
    setForm((f) => ({ ...f, [key]: f[key].filter((_, i) => i !== idx) }));

  const progress = Math.round(((step - 1) / (stepConfigs.length - 1)) * 100);

  // Validate current step before advancing
  const handleContinue = () => {
    const errors = validateStep(step, form);
    if (Object.keys(errors).length > 0) {
      setStepErrors(errors);
      // Scroll to top to show errors
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setStepErrors({});
    setStep((s) => Math.min(stepConfigs.length, s + 1));
  };

  const handleBack = () => {
    setStepErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    const errors = validateStep(7, form);
    if (Object.keys(errors).length > 0) {
      setStepErrors(errors);
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("cvFile", form.cvFile);
      if (form.coverLetterFile) formData.append("coverLetterFile", form.coverLetterFile);
      if (form.nationalityProofFile) formData.append("nationalityProofFile", form.nationalityProofFile);
      formData.append(
        "data",
        JSON.stringify({
          positions: form.positions,
          ecowasType: form.ecowasType,
          ecowasInstitution: form.ecowasInstitution,
          firstName: form.firstName,
          secondName: form.secondName,
          familyName: form.familyName,
          gender: form.gender,
          dob: form.dob,
          maritalStatus: form.maritalStatus,
          nationality: form.nationality,
          address: form.address,
          city: form.city,
          countryOfResidence: form.countryOfResidence,
          email: form.email,
          mobile: form.mobile,
          languages: form.languages,
          education: form.education,
          qualifications: form.qualifications,
          experience: form.experience,
          references: form.references,
          coverLetter: form.coverLetter,
        }),
      );

      const res = await fetch(`${API_BASE}/api/applications`, {
        method: "POST",
        body: formData,
      });

      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch (parseErr) {
        throw new Error("Server returned an invalid response. If your file is extremely large, please compress it or check your internet connection.");
      }

      if (!res.ok) {
        setModalTitle(t("submissionFailure"));
        setModalText(result.error || t("submissionFailure"));
        setShowModal(true);
        return;
      }

      localStorage.removeItem(DRAFT_KEY);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setModalTitle(t("networkError"));
      const isNetworkOnly = err.message === 'Failed to fetch' || err.message === 'NetworkError when attempting to fetch resource.';
      setModalText(isNetworkOnly ? t("networkError") : (err.message || t("networkError")));
      setShowModal(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(EMPTY_FORM);
    setStep(1);
    setSubmitted(false);
    setStepErrors({});
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (e) {
      console.warn("Could not clear draft:", e);
    }
  };

  if (submitted) return <SuccessScreen form={form} t={t} lang={lang} onReset={handleReset} />;

  const hasErrors = Object.keys(stepErrors).length > 0;

  return (
      <div
        data-lang={lang}
        style={{
          fontFamily: "'Source Sans 3', sans-serif",
          background: C.light,
          minHeight: "100vh",
        }}
      >
        <style>{fontFace}</style>
        <style>{`
          @media (max-width: 600px) {
            .h-cont { padding: 12px 16px !important; flex-direction: column !important; align-items: flex-start !important; gap: 16px !important; }
            .h-logo img { height: 50px !important; }
            .h-title { font-size: 18px !important; }
            .h-actions { align-items: flex-start !important; width: 100% !important; flex-direction: row-reverse !important; justify-content: space-between !important; }
            .c-cont { margin: 16px auto !important; padding: 0 12px 80px !important; }
            .st-btn { padding: 10px 10px !important; font-size: 10px !important; }
            .nav-btn { padding: 8px 16px !important; font-size: 12px !important; }
          }
        `}</style>

        {/* ── Header ── */}
        <div
          style={{
            background: C.primary,
            boxShadow: "0 2px 10px rgba(0,0,0,0.25)",
          }}
        >
          <div
          className="h-cont"
          onClick={() => (window.location.href = "/")}
          style={{
            maxWidth: 900,
            margin: "0 auto",
            padding: "14px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                className="h-logo"
                style={{
                  background: "#fff",
                  padding: "6px",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  flexShrink: 0,
                }}
              >
                <img
                  src="/logo.png"
                  alt="ECOWAS CCJ Logo"
                  style={{ height: 74, width: "auto", display: "block" }}
                />
              </div>
              <div>
                <div
                  className="h-title"
                  style={{
                    color: "#fff",
                    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
                    fontSize: 22,
                    fontWeight: 700,
                    lineHeight: 1.1,
                  }}
                >
                  {t("appName")}
                </div>
                <div
                  style={{
                    color: "rgba(255,255,255,0.75)",
                    fontSize: 12,
                    marginTop: 3,
                  }}
                >
                  {t("headerSubtitle")}
                </div>
                <div
                  style={{
                    display: "inline-block",
                    background: C.gold,
                    color: C.primary,
                    padding: "3px 10px",
                    borderRadius: "4px",
                    fontSize: 11,
                    fontWeight: 800,
                    marginTop: 10,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {t("portalTitle")}
                </div>
              </div>
            </div>
            <div className="h-actions" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
              <DraftBadge savedAt={draftSavedAt} t={t} />
              <select 
                value={lang} 
                onChange={(e) => { e.stopPropagation(); handleLangChange(e.target.value); }}
                onClick={(e) => e.stopPropagation()}
                style={{
                  background: "#f0faf4",
                  color: C.green,
                  border: "1px solid #b2dfc4",
                  borderRadius: "20px",
                  padding: "4px 12px",
                  fontSize: "11px",
                  fontWeight: 700,
                  outline: "none",
                  cursor: "pointer",
                  fontFamily: "'Source Sans 3', sans-serif",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  textAlign: "center"
                }}
              >
                <option value="EN" style={{ color: "#333", background: "#fff" }}>EN — ENGLISH</option>
                <option value="FR" style={{ color: "#333", background: "#fff" }}>FR — FRANÇAIS</option>
                <option value="PT" style={{ color: "#333", background: "#fff" }}>PT — PORTUGUÊS</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── Progress bar ── */}
        <div style={{ background: "#008244", height: 3 }}>
          <div
            style={{
              height: 3,
              background: C.gold,
              width: `${progress}%`,
              transition: "width 0.4s ease",
            }}
          />
        </div>

        {/* ── Step tabs ── */}
        <div
          style={{
            background: "#fff",
            borderBottom: `1px solid ${C.border}`,
            overflowX: "auto",
          }}
        >
          <div style={{ maxWidth: 900, margin: "0 auto", display: "flex" }}>
            {stepConfigs.map((s) => (
              <button
                key={s.id}
                className="st-btn"
                onClick={() => {
                  if (s.id < step) {
                    setStepErrors({});
                    setStep(s.id);
                  }
                }}
                style={{
                  padding: "11px 14px",
                  border: "none",
                  background: "transparent",
                  cursor: s.id < step ? "pointer" : "default",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color:
                    s.id === step ? C.primary : s.id < step ? C.green : "#bbb",
                  borderBottom:
                    s.id === step
                      ? `2.5px solid ${C.primary}`
                      : "2.5px solid transparent",
                  whiteSpace: "nowrap",
                  fontFamily: "'Source Sans 3', sans-serif",
                  transition: "color 0.2s",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 17,
                    height: 17,
                    borderRadius: "50%",
                    background:
                      s.id === step ? C.primary : s.id < step ? C.green : "#eee",
                    color: s.id <= step ? "#fff" : "#bbb",
                    fontSize: 9,
                    marginRight: 5,
                  }}
                >
                  {s.id < step ? "✓" : s.id}
                </span>
                {t(`step_${s.id}`)}
              </button>
            ))}
          </div>
        </div>

        {/* ── Error banner ── */}
        {hasErrors && (
          <div
            style={{ maxWidth: 900, margin: "16px auto 0", padding: "0 16px" }}
          >
            <div
              style={{
                background: "#fff5f5",
                border: "1px solid #feb2b2",
                borderRadius: 8,
                padding: "12px 16px",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#c53030",
                  marginBottom: 6,
                }}
              >
                {t("fixErrors")}
              </div>
              {Object.values(stepErrors).map((err, i) => {
                const transError = t(err);
                return (
                  <div
                    key={i}
                    style={{ fontSize: 12, color: "#c53030", marginBottom: 2 }}
                  >
                    • {transError}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Page content ── */}
        <div
          className="c-cont"
          style={{ maxWidth: 900, margin: "28px auto", padding: "0 16px 100px" }}
        >
          {step === 1 && (
            <StepPosition
              form={form}
              update={update}
              positions={positions}
              loading={positionsLoading}
              errors={stepErrors}
              t={t}
              alertError={alertError}
              lang={lang}
            />
          )}
          {step === 2 && (
            <StepPersonal form={form} update={update} errors={stepErrors} t={t} alertError={alertError} lang={lang} />
          )}
          {step === 3 && (
            <StepLanguages
              form={form}
              updateArr={updateArr}
              errors={stepErrors}
              t={t}
              alertError={alertError}
              lang={lang}
            />
          )}
          {step === 4 && (
            <StepEducation
              form={form}
              updateArr={updateArr}
              addItem={addItem}
              removeItem={removeItem}
              errors={stepErrors}
              t={t}
              alertError={alertError}
              lang={lang}
            />
          )}
          {step === 5 && (
            <StepExperience
              form={form}
              updateArr={updateArr}
              addItem={addItem}
              removeItem={removeItem}
              errors={stepErrors}
              t={t}
              alertError={alertError}
              lang={lang}
            />
          )}
          {step === 6 && (
            <StepReferences
              form={form}
              updateArr={updateArr}
              addItem={addItem}
              removeItem={removeItem}
              errors={stepErrors}
              t={t}
              alertError={alertError}
              lang={lang}
            />
          )}
          {step === 7 && (
            <StepDocuments form={form} update={update} errors={stepErrors} t={t} alertError={alertError} lang={lang} />
          )}
          {step === 8 && <StepReview form={form} t={t} lang={lang} alertError={alertError} />}
        </div>

        {/* ── Bottom nav ── */}
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            background: "#fff",
            borderTop: `1px solid ${C.border}`,
            padding: "12px 24px",
            zIndex: 100,
            boxShadow: "0 -2px 12px rgba(0,0,0,0.07)",
          }}
        >
          <div
            className="nav-container"
            style={{
              maxWidth: 900,
              margin: "0 auto",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <button
              className="nav-btn"
              onClick={handleBack}
              disabled={step === 1}
              style={{
                padding: "10px 22px",
                background: "transparent",
                border: `1.5px solid ${step === 1 ? "#ddd" : C.primary}`,
                borderRadius: 6,
                color: step === 1 ? "#ccc" : C.primary,
                cursor: step === 1 ? "default" : "pointer",
                fontWeight: 600,
                fontSize: 13,
                fontFamily: "'Source Sans 3', sans-serif",
              }}
            >
              ← {t("back")}
            </button>
            <span
              style={{ fontSize: 11, color: C.muted, letterSpacing: "0.03em" }}
            >
              {t("step")} {step} {t("of")} {stepConfigs.length} — {t(`step_${step}`)}
            </span>
            {step < stepConfigs.length ? (
              <button
                className="nav-btn"
                onClick={handleContinue}
                disabled={step === 1 && (positions.length === 0 || positionsLoading)}
                style={{
                  padding: "10px 26px",
                  background:
                    step === 1 && (positions.length === 0 || positionsLoading)
                      ? "#ddd"
                      : C.primary,
                  border: "none",
                  borderRadius: 6,
                  color:
                    step === 1 && (positions.length === 0 || positionsLoading)
                      ? "#999"
                      : "#fff",
                  cursor:
                    step === 1 && (positions.length === 0 || positionsLoading)
                      ? "not-allowed"
                      : "pointer",
                  fontWeight: 600,
                  fontSize: 13,
                  fontFamily: "'Source Sans 3', sans-serif",
                  opacity:
                    step === 1 && (positions.length === 0 || positionsLoading)
                      ? 0.7
                      : 1,
                  transition: "all 0.2s",
                }}
              >
                {t("continue")} →
              </button>
            ) : (
              <button
                className="nav-btn"
                onClick={handleSubmit}
                disabled={submitting}
                style={{
                  padding: "10px 26px",
                  background: submitting ? "#aaa" : C.green,
                  border: "none",
                  borderRadius: 6,
                  color: "#fff",
                  cursor: submitting ? "default" : "pointer",
                  fontWeight: 700,
                  fontSize: 13,
                  fontFamily: "'Source Sans 3', sans-serif",
                }}
              >
                {submitting ? t("submitting") : `${t("submit")} ✓`}
              </button>
            )}
          </div>
        </div>
        {showModal && (
          <Modal title={modalTitle} onClose={() => setShowModal(false)}>
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
              <p style={{ color: C.text, fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>{modalText}</p>
              <button onClick={() => setShowModal(false)}
                style={{ padding: "10px 24px", background: C.primary, color: "#fff", border: "none", borderRadius: 6, fontWeight: 700, cursor: "pointer" }}>
                {t("dismiss")}
              </button>
            </div>
          </Modal>
        )}
      </div>
    );
}

// ─── ERROR BOUNDARY ───────────────────────────────────────────────
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, textAlign: "center", fontFamily: "sans-serif" }}>
          <h2 style={{ color: "#c53030" }}>Something went wrong.</h2>
          <p style={{ color: "#666" }}>The application crashed. Please try clearing your browser cache or contact support.</p>
          <pre style={{ background: "#eee", padding: 20, borderRadius: 8, textAlign: "left", display: "inline-block", maxWidth: "100%", overflow: "auto" }}>
            {this.state.error?.toString()}
          </pre>
          <br /><br />
          <button onClick={() => { localStorage.clear(); window.location.reload(); }} 
            style={{ padding: "10px 20px", background: "#ad4f2e", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>
            Clear Data & Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
