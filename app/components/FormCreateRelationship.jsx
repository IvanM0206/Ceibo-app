import React, { useState } from "react";

export default function CreateRelationshipForm({
  title = "Crear relación",
  peopleList = [],
  values,
  setValues,
  onSubmit,
  onCancel,
  submitLabel = "Guardar",
}) {
  const handleChange = (field, value) => {
    setValues({ ...values, [field]: value });
  };

  console.log("valores", values);

  return (
    <div>
      <h2 style={titleStyle}>{title}</h2>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          maxHeight: "55vh",
          overflowY: "auto",
          paddingRight: 8,
        }}
      >
        <FormSelect
          label="Seleccionar persona"
          value={values.personId || ""}
          onChange={(e) => handleChange("personId", e.target.value)}
          options={[
            { value: "", label: "Seleccionar persona" },
            ...peopleList.map((p) => ({
              value: p.id,
              label: `${p.first_name || ""} ${p.last_name || ""}`.trim(),
            })),
          ]}
        />

        <FormSelect
          label="La primera persona es"
          value={values.relationshipType || ""}
          onChange={(e) => handleChange("relationshipType", e.target.value)}
          options={[
            { value: "", label: "Seleccionar tipo" },
            { value: "hijo", label: "Hijo/a" },
            { value: "padre", label: "Padre/madre" },
            { value: "conyuge", label: "Cónyuge" },
          ]}
        />
      </div>

      {/* Botones */}
      <div style={{ ...buttonContainerStyle, marginTop: 16 }}>
        <button onClick={onSubmit} style={{ ...buttonBase, ...buttonGreen }}>
          {submitLabel}
        </button>
        <button onClick={onCancel} style={{ ...buttonBase, ...buttonGray }}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/* ---------- Subcomponentes ---------- */
function FormSelect({ label, value, onChange, options }) {
  return (
    <div style={fieldContainer}>
      <label style={labelStyle}>{label}</label>
      <select
        value={value}
        onChange={onChange}
        style={{
          ...inputStyle,
          WebkitAppearance: "none",
          MozAppearance: "none",
          appearance: "none",
          paddingRight: 36,
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ---------- Estilos ---------- */
const titleStyle = {
  fontSize: 20,
  fontWeight: 600,
  color: "#222",
  borderBottom: "1px solid #eee",
  paddingBottom: 8,
  marginBottom: 12,
};

const fieldContainer = { display: "flex", flexDirection: "column", gap: 4 };
const labelStyle = { fontSize: 13, color: "#555", fontWeight: 1000 };
const inputStyle = {
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #ccc",
  fontSize: 14,
  color: "#333",
  outline: "none",
};
const buttonContainerStyle = { display: "flex", gap: 8 };
const buttonBase = {
  padding: "10px 12px",
  borderRadius: 6,
  border: "none",
  cursor: "pointer",
  fontSize: 14,
  fontWeight: 500,
};
const buttonGreen = { backgroundColor: "#28a745", color: "white" };
const buttonGray = { backgroundColor: "#6c757d", color: "white" };
