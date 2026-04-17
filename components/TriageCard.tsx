"use client";

import { TriageResult } from "@/types/triage";

interface TriageCardProps {
  result: TriageResult;
}

const config = {
  urgente: {
    color: "var(--urgent)",
    bg: "var(--urgent-bg)",
    border: "var(--urgent-border)",
    label: "Urgente — requiere atención hoy",
    icon: "⚠",
  },
  consulta: {
    color: "var(--warn)",
    bg: "var(--warn-bg)",
    border: "var(--warn-border)",
    label: "Consulta médica recomendada",
    icon: "📋",
  },
  autocuidado: {
    color: "var(--safe)",
    bg: "var(--safe-bg)",
    border: "var(--safe-border)",
    label: "Autocuidado en casa",
    icon: "🏠",
  },
};

export default function TriageCard({ result }: TriageCardProps) {
  const c = config[result.nivel];

  return (
    <div
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 12,
        padding: "14px 16px",
        marginTop: 8,
      }}
    >
      {/* Level badge */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: c.color,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: 11,
            fontFamily: '"DM Mono", monospace',
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: c.color,
          }}
        >
          {c.label}
        </span>
      </div>

      {/* Description */}
      <p
        style={{
          fontSize: 13,
          color: "var(--text)",
          lineHeight: 1.6,
          marginBottom: 8,
        }}
      >
        {result.descripcion}
      </p>

      {/* Action */}
      <p
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: c.color,
          marginBottom: result.especialidad?.length ? 10 : 0,
        }}
      >
        → {result.accion}
      </p>

      {/* Specialty tags */}
      {result.especialidad?.length > 0 && (
        <div
          style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}
        >
          {result.especialidad.map((s, i) => (
            <span
              key={i}
              style={{
                fontSize: 11,
                fontFamily: '"DM Mono", monospace',
                padding: "3px 9px",
                borderRadius: 20,
                background: c.bg,
                color: c.color,
                border: `1px solid ${c.border}`,
              }}
            >
              {s}
            </span>
          ))}
        </div>
      )}

      {/* Questions for doctor */}
      {result.preguntas_medico?.length > 0 && (
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.07)",
            paddingTop: 10,
            marginTop: 4,
          }}
        >
          <p
            style={{
              fontSize: 11,
              fontFamily: '"DM Mono", monospace',
              color: "var(--muted)",
              marginBottom: 7,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Preguntas para el médico
          </p>
          {result.preguntas_medico.map((q, i) => (
            <p
              key={i}
              style={{
                fontSize: 12.5,
                color: "var(--text2)",
                marginBottom: 5,
                paddingLeft: 10,
                borderLeft: `2px solid ${c.border}`,
                lineHeight: 1.5,
              }}
            >
              {q}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
