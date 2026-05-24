import React from "react";
import { C, ECOWAS_INSTITUTIONS, proficiencyLevels } from "../constants";
import {
  SectionHeader,
  Card,
  Row,
  Field,
  Select,
  Input,
  Textarea,
  AddButton,
  RemoveButton,
} from "./SharedUI";

export default function StepReview({ form, t, lang }) {
  const Section = ({ title, children }) => (
    <Card style={{ marginBottom: 14 }}>
      <h3
        style={{
          margin: "0 0 12px",
          color: C.primary,
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          fontFamily: "'Source Sans 3', sans-serif",
          fontWeight: 700,
        }}
      >
        {title}
      </h3>
      <div style={{ display: "grid", gap: 7 }}>{children}</div>
    </Card>
  );
  const R = ({ label, value }) =>
    value ? (
      <div style={{ display: "flex", gap: 12, fontSize: 13 }}>
        <span style={{ minWidth: 180, color: C.muted, flexShrink: 0 }}>
          {label}
        </span>
        <span style={{ color: C.text, fontWeight: 500 }}>{value}</span>
      </div>
    ) : null;

  return (
    <div>
      <SectionHeader
        number={8}
        title={t("review")}
        subtitle={t("reviewSub")}
      />
      <Section title={t("step_1")}>
        {form.positions.length === 0 ? (
          <span style={{ fontSize: 13, color: "#e74c3c" }}>
            ⚠ {t("err_position")}
          </span>
        ) : (
          form.positions.map((p, i) => (
            <R
              key={i}
              label={`${t("step_1")} ${i + 1}`}
              value={p.title}
            />
          ))
        )}
      </Section>
      <Section title={t("personalInfo")}>
        <R
          label={t("ecowasType")}
          value={
            form.ecowasType === "INT"
              ? `${t("internal")} — ${form.ecowasInstitution}`
              : form.ecowasType === "EXT"
                ? t("external")
                : ""
          }
        />
        <R
          label={t("firstName")}
          value={[form.firstName, form.secondName, form.familyName]
            .filter(Boolean)
            .join(" ")}
        />
        <R label={t("gender")} value={form.gender === "Male" ? t("male") : form.gender === "Female" ? t("female") : form.gender} />
        <R label={t("dob")} value={form.dob} />
        <R label={t("nationality")} value={form.nationality} />
        <R label={t("email")} value={form.email} />
        <R label={t("mobile")} value={form.mobile} />
        <R label={t("countryOfResidence")} value={form.countryOfResidence} />
      </Section>
      <Section title={t("step_4")}>
        {form.education
          .filter((e) => e.level)
          .map((e, i) => (
            <R
              key={i}
              label={e.level}
              value={`${e.field} — ${e.institution} (${e.year})`}
            />
          ))}
      </Section>
      <Section title={t("step_5")}>
        {form.experience
          .filter((e) => e.employer)
          .map((e, i) => (
            <R
              key={i}
              label={`${e.startDate} – ${e.endDate}`}
              value={`${e.employer}`}
            />
          ))}
      </Section>
      <Section title={t("step_6")}>
        {form.references
          .filter((r) => r.name)
          .map((r, i) => (
            <R
              key={i}
              label={`${t("references")} ${i + 1}`}
              value={`${r.name}${r.jobTitle ? `, ${r.jobTitle}` : ""}`}
            />
          ))}
      </Section>
      <Section title={t("step_7")}>
        <R label={t("cv")} value={form.cvFile?.name || `⚠ ${t("notSpecified")}`} />
        <R
          label={t("coverLetter")}
          value={
            form.coverLetterMode === "type"
              ? (form.coverLetter?.trim() ? `✓ (${lang === "FR" ? "Saisi" : lang === "PT" ? "Digitado" : "Typed"})` : `⚠ ${t("notSpecified")}`)
              : (form.coverLetterFile?.name || `⚠ ${t("notSpecified")}`)
          }
        />
        {form.nationalityProofFile && (
          <R
            label={t("nationalityProof")}
            value={form.nationalityProofFile.name}
          />
        )}
      </Section>
      <div
        style={{
          padding: "14px 18px",
          background: "#fffbea",
          border: `1px solid ${C.gold}`,
          borderRadius: 8,
          marginTop: 4,
        }}
      >
        <p
          style={{ margin: 0, fontSize: 12, color: "#7a5e00", lineHeight: 1.6 }}
        >
          <strong>{lang === "FR" ? "Déclaration :" : lang === "PT" ? "Declaração :" : "Declaration :"}</strong> {lang === "FR" 
            ? "Je certifie que toutes les informations fournies dans cette demande sont véridiques et exactes. Je comprends que toute fausse déclaration peut entraîner la disqualification ou le licenciement."
            : lang === "PT"
            ? "Certifico que todas as informações fornecidas neste formulário são verdadeiras e precisas. Compreendo que qualquer declaração falsa pode resultar em desqualificação ou demissão."
            : "I certify that all information provided in this application is true and accurate to the best of my knowledge. I understand that any misrepresentation may result in disqualification or dismissal."
          }
        </p>
      </div>
    </div>
  );
}
