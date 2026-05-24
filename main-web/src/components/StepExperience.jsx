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

export default function StepExperience({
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
        number={5}
        title={t("experience")}
        subtitle={t("experienceSub")}
      />
      {form.experience.map((exp, i) => (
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
              {lang === "FR" ? "Expérience professionnelle" : lang === "PT" ? "Experiência Profissional" : "Professional Experience"} {i + 1}
            </span>
            {i > 0 && (
              <RemoveButton onClick={() => removeItem("experience", i)} />
            )}
          </div>
          <Row>
            <Field label={t("startDate")} required half>
              <Input
                value={exp.startDate}
                onChange={(e) =>
                  updateArr("experience", i, "startDate", e.target.value)
                }
                placeholder="e.g. July 2022"
              />
            </Field>
            <Field label={t("endDate")} required half>
              <Input
                value={exp.endDate}
                onChange={(e) =>
                  updateArr("experience", i, "endDate", e.target.value)
                }
                placeholder="e.g. February 2025 or Present"
              />
            </Field>
          </Row>
          <Row>
            <Field label={t("expType")} half>
              <Select
                value={exp.type}
                onChange={(e) =>
                  updateArr("experience", i, "type", e.target.value)
                }
              >
                <option value="">{t("choose")}...</option>
                <option value="Full-Time">Full-Time / Temps plein</option>
                <option value="Part-Time">Part-Time / Temps partiel</option>
                <option value="Contract">Contract / Contrat</option>
                <option value="Internship">Internship / Stage</option>
                <option value="Consultancy">Consultancy / Consultation</option>
              </Select>
            </Field>
            <Field label={t("employer")} required half>
              <Input
                value={exp.employer}
                onChange={(e) =>
                  updateArr("experience", i, "employer", e.target.value)
                }
                placeholder="Organisation name, city"
              />
            </Field>
          </Row>
          <Field label={t("duties")} required>
            <Textarea
              value={exp.duties}
              onChange={(e) =>
                updateArr("experience", i, "duties", e.target.value)
              }
              placeholder="Your job title and key responsibilities..."
            />
          </Field>
        </Card>
      ))}
      <AddButton
        onClick={() =>
          addItem("experience", {
            startDate: "",
            endDate: "",
            type: "",
            employer: "",
            duties: "",
          })
        }
        label={t("addExperience")}
      />
    </div>
  );
}
