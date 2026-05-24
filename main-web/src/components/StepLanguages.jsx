import React from "react";
import { C, proficiencyLevels } from "../constants";
import {
  SectionHeader,
  Card,
  Row,
  Field,
  Select,
} from "./SharedUI";

export default function StepLanguages({
  form,
  updateArr,
  errors = {},
  t,
  lang,
}) {
  const langLabels = {
    English: "English / Anglais / Inglês",
    French: "French / Français / Francês",
    Portuguese: "Portuguese / Portugais / Português",
  };

  const errorBorder = (hasError) =>
    hasError ? { borderColor: "#fc8181" } : {};

  return (
    <div>
      <SectionHeader
        number={3}
        title={t("languages")}
        subtitle={t("languagesSub")}
      />

      {errors.languages && (
        <Card style={{ border: "1px solid #feb2b2", background: "#fff5f5", marginBottom: 14 }}>
          <div style={{ fontSize: 13, color: "#c53030", fontWeight: 600 }}>
            ⚠ {t(errors.languages)}
          </div>
        </Card>
      )}

      {form.languages.map((l, i) => {
        // Check if this specific language has incomplete fields
        const skills = [l.spoken, l.read, l.written, l.understanding];
        const filledCount = skills.filter(Boolean).length;
        const isLanguageIncomplete = (filledCount > 0 && filledCount < 4) || (errors.languages && filledCount < 4);

        return (
          <Card key={i} style={isLanguageIncomplete ? { border: "1px dashed #fc8181", background: "#fffaf9" } : {}}>
            <h3
              style={{
                margin: "0 0 16px",
                color: isLanguageIncomplete ? "#c53030" : C.green,
                fontSize: 14,
                fontFamily: "'Playfair Display', serif",
              }}
            >
              {langLabels[l.lang]} {isLanguageIncomplete && (
                <span style={{ fontSize: 11, fontWeight: "normal", color: "#e53e3e", marginLeft: 6 }}>
                  ({lang === "FR" ? "incomplet" : lang === "PT" ? "incompleto" : "incomplete"})
                </span>
              )}
            </h3>
            <Row>
              {["spoken", "read", "written", "understanding"].map((skill) => {
                const isFieldEmptyAndLanguageStarted = isLanguageIncomplete && !l[skill];
                return (
                  <Field
                    label={t(skill) !== skill ? t(skill) : skill.charAt(0).toUpperCase() + skill.slice(1)}
                    key={skill}
                    half
                  >
                    <Select
                      value={l[skill]}
                      onChange={(e) =>
                        updateArr("languages", i, skill, e.target.value)
                      }
                      style={errorBorder(isFieldEmptyAndLanguageStarted)}
                    >
                      {proficiencyLevels.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl ? t(`level_${lvl}`) : t("selectLevel")}
                        </option>
                      ))}
                    </Select>
                  </Field>
                );
              })}
            </Row>
          </Card>
        );
      })}
    </div>
  );
}
