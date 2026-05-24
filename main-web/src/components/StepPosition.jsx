import React from "react";
import { C } from "../constants";
import { SectionHeader, Card } from "./SharedUI";

export default function StepPosition({
  form,
  update,
  positions,
  loading,
  errors = {},
  t,
  lang,
}) {
  const selectedCodes = form.positions.map((p) => p.code);

  const togglePosition = (pos) => {
    const already = form.positions.find((p) => p.code === pos.code);
    if (already) {
      update("positions", []);
    } else {
      update("positions", [pos]);
    }
  };

  return (
    <div>
      <SectionHeader
        number={1}
        title={t("selectPosition")}
        subtitle={t("selectPositionSub")}
      />
      <Card>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: C.muted }}>
          {t("availablePositions")}
        </p>

        {errors.positions && (
          <div
            style={{
              marginBottom: 14,
              padding: "8px 12px",
              background: "#fff5f5",
              border: "1px solid #feb2b2",
              borderRadius: 6,
              fontSize: 12,
              color: "#c53030",
            }}
          >
            ⚠ {t(errors.positions)}
          </div>
        )}

        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "24px 0",
              color: C.muted,
              fontSize: 13,
            }}
          >
            {t("positionsLoading")}
          </div>
        ) : positions.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "24px 0",
              color: C.muted,
              fontSize: 13,
            }}
          >
            {t("noPositions")}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {positions.map((pos) => {
              const selected = selectedCodes.includes(pos.code);
              return (
                <div
                  key={pos.code}
                  onClick={() => togglePosition(pos)}
                  style={{
                    padding: "14px 18px",
                    border: `2px solid ${selected ? C.green : C.border}`,
                    borderRadius: 8,
                    cursor: "pointer",
                    background: selected ? "#f0faf4" : "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    transition: "all 0.15s",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: selected ? C.green : C.text,
                      }}
                    >
                      {pos.title}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      border: `2px solid ${selected ? C.green : C.border}`,
                      background: selected ? C.green : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {selected && (
                      <span style={{ color: "#fff", fontSize: 12 }}>✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {form.positions.length > 0 && (
          <div
            style={{
              marginTop: 16,
              padding: "10px 14px",
              background: "#fff8e6",
              border: `1px solid ${C.gold}`,
              borderRadius: 6,
              fontSize: 12,
              color: "#7a5e00",
            }}
          >
            <strong>{t("selectedCount")}:</strong>{" "}
            {form.positions[0].title}
          </div>
        )}
      </Card>
    </div>
  );
}
