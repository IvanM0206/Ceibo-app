import React, { useState } from "react";

export default function BasePersonForm({
  title,
  oldValues,
  values,
  setValues,
  onSubmit,
  onCancel,
  submitLabel,
}) {
  const [showExtraFields, setShowExtraFields] = useState(false);

  const handleChange = (field, value) => {
    setValues({ ...values, [field]: value });
  };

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
        {/* Campos principales */}
        <div style={formGridStyle}>
          <FormInput
            label="Nombre"
            value={values.firstName || oldValues.first_name}
            onChange={(e) => handleChange("firstName", e.target.value)}
          />
          <FormInput
            label="Segundo nombre"
            value={values.middleName || oldValues.middle_name}
            onChange={(e) => handleChange("middleName", e.target.value)}
          />
          <FormInput
            label="Apellido"
            value={values.lastName || oldValues.last_name}
            onChange={(e) => handleChange("lastName", e.target.value)}
          />
          <FormInput
            label="Fecha de nacimiento"
            type="date"
            value={values.birthDate || oldValues.birth_date}
            onChange={(e) => handleChange("birthDate", e.target.value)}
          />
          <FormSelect
            label="Sexo"
            value={values.gender || oldValues.gender}
            onChange={(e) => handleChange("gender", e.target.value)}
            options={[
              { value: "", label: "Seleccionar" },
              { value: "Male", label: "Masculino" },
              { value: "Female", label: "Femenino" },
              { value: "Other", label: "Otro" },
            ]}
          />
        </div>

        {/* Botón para mostrar campos extra */}
        {!showExtraFields && (
          <button
            type="button"
            onClick={() => setShowExtraFields(true)}
            style={{ ...buttonBase, ...buttonBlue, marginTop: 8 }}
          >
            <i className="fa-solid fa-add"></i> Ver más
          </button>
        )}

        {/* Campos extra, ya sin modal */}
        {showExtraFields && (
          <div
            style={{
              marginTop: 12,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <FormInput
              label="Lugar de nacimiento"
              value={values.birthPlace || ""}
              onChange={(e) => handleChange("birthPlace", e.target.value)}
            />
            <FormCheckbox
              label="Vive actualmente"
              checked={values.isLiving || false}
              onChange={(e) => handleChange("isLiving", e.target.checked)}
            />
            {!values.isLiving && (
              <FormInput
                label="Fecha de defunción"
                type="date"
                value={values.deathDate || ""}
                onChange={(e) => handleChange("deathDate", e.target.value)}
              />
            )}
            {!values.isLiving && (
              <FormInput
                label="Lugar de defunción"
                value={values.deathPlace || ""}
                onChange={(e) => handleChange("deathPlace", e.target.value)}
              />
            )}
            <FormInput
              label="Lugar de residencia"
              value={values.residencePlace || ""}
              onChange={(e) => handleChange("residencePlace", e.target.value)}
            />
            <FormInput
              label="Nivel educativo"
              value={values.academicLevel || ""}
              onChange={(e) => handleChange("academicLevel", e.target.value)}
            />
            <FormInput
              label="Ocupación"
              value={values.occupation || ""}
              onChange={(e) => handleChange("occupation", e.target.value)}
            />
            <FormTextArea
              label="Descripción / notas"
              value={values.notes || ""}
              onChange={(e) => handleChange("notes", e.target.value)}
            />
          </div>
        )}
      </div>
      {/* Botones al final */}
      <div style={{ ...buttonContainerStyle, marginTop: 16, marginBottom: 8 }}>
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

/* ---------- Subcomponentes reutilizables ---------- */
function FormInput({ label, type = "text", value, onChange }) {
  return (
    <div style={fieldContainer}>
      <label style={labelStyle}>{label}</label>
      <input type={type} value={value} onChange={onChange} style={inputStyle} />
    </div>
  );
}

function FormSelect({ label, value, onChange, options }) {
  const className = "form-select-custom";

  return (
    <div style={fieldContainer}>
      <label style={labelStyle}>{label}</label>
      <div style={{ position: "relative" }}>
        <select
          className={className}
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

        {/* Estilos específicos para el select y las opciones */}
        <style>{`
          .form-select-custom {
            background-color: #fff;
            color: #333;
            border-radius: 6px;
            border: 1px solid #ccc;
            padding: 8px 10px;
            font-size: 14px;
            outline: none;
          }

          /* Opciones dentro del dropdown */
          .form-select-custom option {
            background: #fff;
            color: #333;
            padding: 6px 8px;
          }

          /* Estilo para la opción seleccionada en navegadores que lo soportan */
          .form-select-custom option:checked {
            background-color: #007bff;
            color: #fff;
          }

          /* Hover en las opciones (puede variar según navegador) */
          .form-select-custom option:hover {
            background-color: #e6f0ff;
          }

          /* Quitar flecha nativa en IE */
          .form-select-custom::-ms-expand {
            display: none;
          }
        `}</style>
      </div>
    </div>
  );
}

function FormCheckbox({ label, checked, onChange }) {
  return (
    <div
      style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}
    >
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span style={{ fontSize: 14, color: "#333" }}>{label}</span>
    </div>
  );
}

function FormTextArea({ label, value, onChange }) {
  return (
    <div style={fieldContainer}>
      <label style={labelStyle}>{label}</label>
      <textarea
        value={value}
        onChange={onChange}
        style={{ ...inputStyle, height: 80, resize: "vertical" }}
      />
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
const formGridStyle = { display: "flex", flexDirection: "column", gap: 10 };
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
const buttonBlue = { backgroundColor: "#007bff", color: "white" };
