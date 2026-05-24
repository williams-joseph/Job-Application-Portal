import React from "react";
import { C, ECOWAS_INSTITUTIONS } from "../constants";
import { SectionHeader, Card, Row, Field, Select, Input } from "./SharedUI";

const ErrorMsg = ({ msg }) =>
  msg ? (
    <div style={{ fontSize: 11, color: "#c53030", marginTop: 4 }}>⚠ {msg}</div>
  ) : null;

const errorBorder = (hasError) => (hasError ? { borderColor: "#fc8181" } : {});

export default function StepPersonal({ form, update, errors = {}, t, lang }) {
  const isInternal = form.ecowasType === "INT";

  return (
    <div>
      <SectionHeader
        number={2}
        title={t("personalInfo")}
        subtitle={t("personalInfoSub")}
      />
      <Card>
        <Row>
          <Field label={t("ecowasType")} required half>
            <Select
              value={form.ecowasType}
              onChange={(e) => {
                update("ecowasType", e.target.value);
                if (e.target.value !== "INT") update("ecowasInstitution", "");
              }}
              style={errorBorder(errors.ecowasType)}
            >
              <option value="">{t("dismiss")}...</option>
              <option value="EXT">{t("external")}</option>
              <option value="INT">{t("internal")}</option>
            </Select>
            <ErrorMsg msg={errors.ecowasType} />
          </Field>
          {isInternal && (
            <Field label={t("ecowasInstitution")} required half>
              <Select
                value={form.ecowasInstitution}
                onChange={(e) => update("ecowasInstitution", e.target.value)}
                style={errorBorder(errors.ecowasInstitution)}
              >
                <option value="">Select institution...</option>
                {ECOWAS_INSTITUTIONS.map((inst) => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
              </Select>
              <ErrorMsg msg={errors.ecowasInstitution} />
            </Field>
          )}
        </Row>

        <Row>
          <Field label={t("firstName")} required half>
            <Input
              value={form.firstName}
              onChange={(e) => update("firstName", e.target.value)}
              placeholder={t("firstName")}
              style={errorBorder(errors.firstName)}
            />
            <ErrorMsg msg={t(errors.firstName)} />
          </Field>
          <Field label={t("secondName")} half>
            <Input
              value={form.secondName}
              onChange={(e) => update("secondName", e.target.value)}
              placeholder={t("secondName")}
            />
          </Field>
        </Row>
        <Row>
          <Field label={t("familyName")} required half>
            <Input
              value={form.familyName}
              onChange={(e) => update("familyName", e.target.value)}
              placeholder={t("familyName")}
              style={errorBorder(errors.familyName)}
            />
            <ErrorMsg msg={t(errors.familyName)} />
          </Field>
          <Field label={t("gender")} required half>
            <Select
              value={form.gender}
              onChange={(e) => update("gender", e.target.value)}
              style={errorBorder(errors.gender)}
            >
              <option value="">{t("dismiss")}...</option>
              <option value="Male">{t("male")}</option>
              <option value="Female">{t("female")}</option>
            </Select>
            <ErrorMsg msg={t(errors.gender)} />
          </Field>
        </Row>
        <Row>
          <Field label={t("dob")} required half>
            <Input
              type="date"
              value={form.dob}
              onChange={(e) => update("dob", e.target.value)}
              autoComplete="off"
              style={errorBorder(errors.dob)}
            />
            <ErrorMsg msg={t(errors.dob)} />
          </Field>
          <Field label={t("maritalStatus")} half>
            <Select
              value={form.maritalStatus}
              onChange={(e) => update("maritalStatus", e.target.value)}
            >
              <option value="">{t("dismiss")}...</option>
              <option value="Single">{lang === "FR" ? "Célibataire" : lang === "PT" ? "Solteiro(a)" : "Single"}</option>
              <option value="Married">{lang === "FR" ? "Marié(e)" : lang === "PT" ? "Casado(a)" : "Married"}</option>
              <option value="Divorced">{lang === "FR" ? "Divorcé(e)" : lang === "PT" ? "Divorciado(a)" : "Divorced"}</option>
              <option value="Widowed">{lang === "FR" ? "Veuf/Veuve" : lang === "PT" ? "Viúvo(a)" : "Widowed"}</option>
            </Select>
          </Field>
        </Row>
        <Field label={t("nationality")} required>
          <Input
            value={form.nationality}
            onChange={(e) => update("nationality", e.target.value)}
            placeholder="e.g. Nigerian"
            style={errorBorder(errors.nationality)}
          />
          <ErrorMsg msg={t(errors.nationality)} />
        </Field>
      </Card>

      <SectionHeader
        number="2b"
        title="Contact Information"
        subtitle="Information Contact / Coordenadas para Contato"
      />
      <Card>
        <Field label={t("residentialAddress")} required>
          <Input
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            placeholder={t("residentialAddress")}
            style={errorBorder(errors.address)}
          />
          <ErrorMsg msg={t(errors.address)} />
        </Field>
        <Row>
          <Field label={t("city")} required half>
            <Input
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              placeholder={t("city")}
              style={errorBorder(errors.city)}
            />
            <ErrorMsg msg={t(errors.city)} />
          </Field>
          <Field label={t("countryOfResidence")} required half>
            <Input
              value={form.countryOfResidence}
              onChange={(e) => update("countryOfResidence", e.target.value)}
              placeholder={t("countryOfResidence")}
              style={errorBorder(errors.countryOfResidence)}
            />
            <ErrorMsg msg={t(errors.country)} />
          </Field>
        </Row>
        <Row>
          <Field label={t("email")} required half>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder={t("email")}
              style={errorBorder(errors.email)}
            />
            <ErrorMsg msg={t(errors.email)} />
          </Field>
          <Field label={t("mobile")} required half>
            <Input
              type="tel"
              value={form.mobile}
              onChange={(e) => update("mobile", e.target.value)}
              placeholder="+234 800 0000 000"
              style={errorBorder(errors.mobile)}
            />
            <ErrorMsg msg={t(errors.mobile)} />
          </Field>
        </Row>
      </Card>
    </div>
  );
}
