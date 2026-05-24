import React from "react";
import { C } from "../constants";
import {
  SectionHeader,
  Card,
  Row,
  Field,
  Input,
  AddButton,
  RemoveButton,
} from "./SharedUI";

const ErrorMsg = ({ msg }) =>
  msg ? (
    <div style={{ fontSize: 11, color: "#c53030", marginTop: 4 }}>⚠ {msg}</div>
  ) : null;

const errorBorder = (hasError) => (hasError ? { borderColor: "#fc8181" } : {});

export default function StepReferences({
  form,
  updateArr,
  addItem,
  removeItem,
  errors = {},
  t,
  lang,
}) {
  return (
    <div>
      <SectionHeader
        number={6}
        title={t("references")}
        subtitle={t("referencesSub")}
      />

      {errors.references && (
        <div
          style={{
            marginBottom: 16,
            padding: "10px 14px",
            background: "#fff5f5",
            border: "1px solid #feb2b2",
            borderRadius: 6,
            fontSize: 12,
            color: "#c53030",
          }}
        >
          ⚠ {t(errors.references)}
        </div>
      )}

      {form.references.map((ref, i) => {
        const emailDupError = errors[`ref_${i}_email_dup`];
        const mobileDupError = errors[`ref_${i}_mobile_dup`];
        const emailError = errors[`ref_${i}_email`] || emailDupError;
        const mobileError = errors[`ref_${i}_mobile`] || mobileDupError;

        return (
          <Card
            key={i}
            style={{
              border:
                emailDupError || mobileDupError
                  ? "1.5px solid #fc8181"
                  : undefined,
            }}
          >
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
                {t("references")} {i + 1}
              </span>
              {i > 0 && (
                <RemoveButton onClick={() => removeItem("references", i)} />
              )}
            </div>

            {(emailDupError || mobileDupError) && (
              <div
                style={{
                  marginBottom: 12,
                  padding: "8px 12px",
                  background: "#fff5f5",
                  border: "1px solid #feb2b2",
                  borderRadius: 6,
                  fontSize: 12,
                  color: "#c53030",
                }}
              >
                ⚠ {lang === "FR" 
                  ? "Les coordonnées de la référence ne peuvent pas correspondre à vos propres coordonnées personnelles." 
                  : lang === "PT"
                  ? "Os detalhes de contacto da referência não podem coincidir com os seus próprios detalhes pessoais."
                  : "Reference contact details cannot match your own personal details."}
              </div>
            )}

            <Row>
              <Field label={t("refName")} required half>
                <Input
                  value={ref.name}
                  onChange={(e) =>
                    updateArr("references", i, "name", e.target.value)
                  }
                  placeholder="e.g. Prof. John Doe"
                />
              </Field>
              <Field label={t("jobTitle")} half>
                <Input
                  value={ref.jobTitle}
                  onChange={(e) =>
                    updateArr("references", i, "jobTitle", e.target.value)
                  }
                  placeholder="e.g. Partner, Law Firm S.A.N"
                />
              </Field>
            </Row>
            <Row>
              <Field label={t("business")} half>
                <Input
                  value={ref.business}
                  onChange={(e) =>
                    updateArr("references", i, "business", e.target.value)
                  }
                  placeholder="Organisation name"
                />
              </Field>
              <Field label={t("refEmail")} required half>
                <Input
                  type="email"
                  value={ref.email}
                  onChange={(e) =>
                    updateArr("references", i, "email", e.target.value)
                  }
                  placeholder="reference@email.com"
                  style={errorBorder(emailError)}
                />
                <ErrorMsg msg={t(emailError)} />
              </Field>
            </Row>
            <Field label={t("mobile")} required half>
              <Input
                value={ref.mobile}
                onChange={(e) =>
                  updateArr("references", i, "mobile", e.target.value)
                }
                placeholder="+234 800 0000 000"
                style={errorBorder(mobileError)}
              />
              <ErrorMsg msg={t(mobileError)} />
            </Field>
          </Card>
        );
      })}

      {form.references.length < 3 && (
        <AddButton
          onClick={() =>
            addItem("references", {
              name: "",
              jobTitle: "",
              business: "",
              email: "",
              mobile: "",
            })
          }
          label={t("addReference")}
        />
      )}
    </div>
  );
}
