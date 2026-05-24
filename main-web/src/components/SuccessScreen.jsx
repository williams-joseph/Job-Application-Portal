import { C } from "../constants";
import { fontFace } from "./SharedUI";

export default function SuccessScreen({ form, t, lang, onReset }) {
  return (
    <div
      style={{
        fontFamily: "'Source Sans 3', sans-serif",
        background: C.light,
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <style>{fontFace}</style>
      <style>{`
        @media (max-width: 600px) {
          .success-card { padding: 32px 20px !important; }
          .success-title { font-size: 20px !important; }
          .success-text { font-size: 13px !important; }
        }
      `}</style>
      <div
        className="success-card"
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: "48px 40px",
          maxWidth: 540,
          width: "100%",
          textAlign: "center",
          boxShadow: "0 4px 32px rgba(173,79,46,0.1)",
          border: `1px solid ${C.border}`,
        }}
      >
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: "50%",
            background: C.green,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 22px",
            fontSize: 28,
            color: "#fff",
          }}
        >
          ✓
        </div>
        <h1
          className="success-title"
          style={{
            color: C.green,
            fontFamily: "'Playfair Display', serif",
            margin: "0 0 8px",
            fontSize: 24,
          }}
        >
          {t("submissionSuccess")}
        </h1>
        <p
          className="success-text"
          style={{
            color: C.muted,
            margin: "0 0 24px",
            lineHeight: 1.7,
            fontSize: 14,
          }}
        >
          {lang === "FR" ? "Merci," : lang === "PT" ? "Obrigada," : "Thank you,"}{" "}
          <strong style={{ color: C.text }}>
            {form.firstName} {form.familyName}
          </strong>
          .<br />
          {t("successMsg")}
        </p>
        {form.positions.length > 0 && (
          <div style={{ marginBottom: 20, fontSize: 13, color: C.muted }}>
            {lang === "FR" ? "Postulé pour :" : lang === "PT" ? "Candidatou-se a :" : "Applied for :"}
            <div style={{ marginTop: 8 }}>
              {form.positions.map((p) => (
                <span
                  key={p.code}
                  style={{
                    display: "inline-block",
                    background: "#f0faf4",
                    color: C.green,
                    padding: "4px 12px",
                    borderRadius: 4,
                    margin: "4px",
                    fontWeight: 600,
                    fontSize: 12
                  }}
                >
                  {p.title}
                </span>
              ))}
            </div>
          </div>
        )}
        <p style={{ color: C.muted, fontSize: 12, lineHeight: 1.7 }}>
          {t("successReference")}<br />
          {t("successEmailNote")} <strong>{form.email}</strong>.<br />
          {lang === "FR" ? "Bonne chance ! Vous pouvez maintenant quitter la page." : lang === "PT" ? "Boa sorte! Você pode sair da página agora." : "Good luck! You can exit the page now."}
        </p>
        
        {onReset && (
          <div style={{ marginTop: 12 }}>
            <button
              onClick={onReset}
              style={{
                marginTop: 16,
                padding: "12px 28px",
                background: C.primary,
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                fontFamily: "'Source Sans 3', sans-serif",
                boxShadow: "0 4px 14px rgba(173,79,46,0.3)",
                transition: "all 0.2s ease",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#913e20";
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 6px 20px rgba(173,79,46,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = C.primary;
                e.currentTarget.style.transform = "none";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(173,79,46,0.3)";
              }}
            >
              {lang === "FR"
                ? "Soumettre une autre candidature"
                : lang === "PT"
                ? "Enviar outra candidatura"
                : "Submit Another Application"} ⟳
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
