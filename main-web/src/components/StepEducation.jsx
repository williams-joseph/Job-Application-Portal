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

export default function StepEducation({
  form,
  updateArr,
  addItem,
  removeItem,
  t,
  lang,
}) {
  return (
    <div>
      <SectionHeader
        number={4}
        title={t("education")}
        subtitle={t("educationSub")}
      />
      {form.education.map((edu, i) => (
        <Card key={i}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {lang === "FR" ? "Qualification académique" : lang === "PT" ? "Qualificação Acadêmica" : "Educational Qualification"} {i + 1}
            </span>
            {i > 0 && (
              <RemoveButton onClick={() => removeItem("education", i)} />
            )}
          </div>
          <Row>
            <Field label={t("degreeLevel")} required half>
              <Select
                value={edu.level}
                onChange={(e) =>
                  updateArr("education", i, "level", e.target.value)
                }
              >
                <option value="">{t("choose")}...</option>
                {[
                  "Doctorate/PhD",
                  "Master's",
                  "Bachelor's / LLB",
                  "HND",
                  "OND",
                  "Professional Diploma",
                  "Other",
                ].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </Select>
            </Field>
            <Field label={`${t("year")} (e.g. 2018–2022)`} required half>
              <Input
                value={edu.year}
                onChange={(e) =>
                  updateArr("education", i, "year", e.target.value)
                }
                placeholder="e.g. 2019–2023"
              />
            </Field>
          </Row>
          <Row>
            <Field label={t("field")} required half>
              <Input
                value={edu.field}
                onChange={(e) =>
                  updateArr("education", i, "field", e.target.value)
                }
                placeholder="e.g. Law, Computer Science"
              />
            </Field>
            <Field label={t("institution")} required half>
              <Input
                value={edu.institution}
                onChange={(e) =>
                  updateArr("education", i, "institution", e.target.value)
                }
                placeholder="e.g. University of Lagos"
              />
            </Field>
          </Row>
        </Card>
      ))}
      <AddButton
        onClick={() =>
          addItem("education", {
            level: "",
            year: "",
            field: "",
            institution: "",
          })
        }
        label={t("addDegree")}
      />

      <div style={{ marginTop: 32 }}>
        <SectionHeader
          number="4b"
          title={t("certifications")}
          subtitle={t("certificationsSub")}
        />
        {form.qualifications.map((q, i) => (
          <Card key={i}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: C.muted,
                  textTransform: "uppercase",
                }}
              >
                {lang === "FR" ? "Qualification / Certification" : lang === "PT" ? "Qualificação / Certificação" : "Qualification / Certification"} {i + 1}
              </span>
              {i > 0 && (
                <RemoveButton onClick={() => removeItem("qualifications", i)} />
              )}
            </div>
            <Row>
              <Field label={t("certTitle")} half>
                <Input
                  value={q.title}
                  onChange={(e) =>
                    updateArr("qualifications", i, "title", e.target.value)
                  }
                  placeholder="e.g. Member, NICA"
                />
              </Field>
              <Field label={t("centre")} half>
                <Input
                  value={q.centre}
                  onChange={(e) =>
                    updateArr("qualifications", i, "centre", e.target.value)
                  }
                  placeholder="Issuing body"
                />
              </Field>
            </Row>
            <Field label={t("year")} half>
              <Input
                value={q.year}
                onChange={(e) =>
                  updateArr("qualifications", i, "year", e.target.value)
                }
                placeholder="e.g. 2022"
              />
            </Field>
          </Card>
        ))}
        <AddButton
          onClick={() =>
            addItem("qualifications", { title: "", centre: "", year: "" })
          }
          label={t("addQualification")}
        />
      </div>
    </div>
  );
}
