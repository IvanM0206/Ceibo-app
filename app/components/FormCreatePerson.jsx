// components/FormularioPersona.jsx
import React, { useState } from "react";

export default function FormCreatePerson({
  modo = "crear",
  values,
  setValues,
  onSubmit,
  onCancel,
}) {
  const isEditar = modo === "editar";
  const [showExtraModal, setShowExtraModal] = useState(false);

  const handleChange = (field, value) => {
    setValues({ ...values, [field]: value });
  };

  return (
    <div style={containerStyle}>
      <h2 style={titleStyle}>
        {isEditar ? "Editar persona" : "Crear persona"}
      </h2>

      {/* Campos principales */}
      <div style={formGridStyle}>
        <FormInput
          label="Nombre"
          value={values.nombre || ""}
          onChange={(e) => handleChange("nombre", e.target.value)}
        />
        <FormInput
          label="Apellido"
          value={values.apellido || ""}
          onChange={(e) => handleChange("apellido", e.target.value)}
        />
        <FormInput
          label="Fecha de nacimiento"
          type="date"
          value={values.fechaNacimiento || ""}
          onChange={(e) => handleChange("fechaNacimiento", e.target.value)}
        />
        <FormSelect
          label="Sexo"
          value={values.genero || ""}
          onChange={(e) => handleChange("genero", e.target.value)}
          options={[
            { value: "", label: "Seleccionar" },
            { value: "Male", label: "Masculino" },
            { value: "Female", label: "Femenino" },
            { value: "Other", label: "Otro" },
          ]}
        />
      </div>

      {/* Botones */}
      <div style={buttonContainerStyle}>
        <button onClick={onSubmit} style={{ ...buttonBase, ...buttonGreen }}>
          {isEditar ? "Guardar cambios" : "Crear y vincular"}
        </button>

        <button onClick={onCancel} style={{ ...buttonBase, ...buttonGray }}>
          Cancelar
        </button>

        <button
          type="button"
          onClick={() => setShowExtraModal(true)}
          style={{ ...buttonBase, ...buttonBlue }}
        >
          Editar más
        </button>
      </div>

      {/* Modal de campos extra */}
      {showExtraModal && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h3 style={{ marginBottom: 12, color: "#333" }}>
              Información adicional
            </h3>

            <div style={formGridStyle}>
              <FormInput
                label="Nombre completo"
                value={values.nombreCompleto || ""}
                onChange={(e) =>
                  handleChange("nombreCompleto", e.target.value)
                }
              />
              <FormInput
                label="Lugar de nacimiento"
                value={values.lugarNacimiento || ""}
                onChange={(e) =>
                  handleChange("lugarNacimiento", e.target.value)
                }
              />
              <FormCheckbox
                label="Vive actualmente"
                checked={values.vive || false}
                onChange={(e) => handleChange("vive", e.target.checked)}
              />
              <FormInput
                label="Fecha de defunción"
                type="date"
                value={values.fechaDefuncion || ""}
                onChange={(e) =>
                  handleChange("fechaDefuncion", e.target.value)
                }
              />
              <FormInput
                label="Lugar de defunción"
                value={values.lugarDefuncion || ""}
                onChange={(e) =>
                  handleChange("lugarDefuncion", e.target.value)
                }
              />
              <FormInput
                label="Nombres alternativos"
                value={values.nombresAlternativos || ""}
                onChange={(e) =>
                  handleChange("nombresAlternativos", e.target.value)
                }
              />
              <FormInput
                label="Lugar de residencia"
                value={values.lugarResidencia || ""}
                onChange={(e) =>
                  handleChange("lugarResidencia", e.target.value)
                }
              />
              <FormInput
                label="Nivel educativo"
                value={values.nivelEducativo || ""}
                onChange={(e) =>
                  handleChange("nivelEducativo", e.target.value)
                }
              />
              <FormInput
                label="Ocupación"
                value={values.ocupacion || ""}
                onChange={(e) => handleChange("ocupacion", e.target.value)}
              />
              <FormTextArea
                label="Descripción / notas"
                value={values.descripcion || ""}
                onChange={(e) => handleChange("descripcion", e.target.value)}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
              <button
                onClick={() => setShowExtraModal(false)}
                style={{ ...buttonBase, ...buttonGray }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Componentes reutilizables ---------- */

function FormInput({ label, type = "text", value, onChange }) {
  return (
    <div style={fieldContainer}>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        style={inputStyle}
      />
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
          style={{ ...inputStyle, WebkitAppearance: "none", MozAppearance: "none", appearance: "none", paddingRight: 36 }}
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
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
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
const containerStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 16,
  padding: 20,
  borderRadius: 10,
  backgroundColor: "#fff",
  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  width: "100%",
  maxWidth: 450,
};

const titleStyle = {
  fontSize: 20,
  fontWeight: "600",
  color: "#222",
  borderBottom: "1px solid #eee",
  paddingBottom: 8,
  marginBottom: 12,
};

const formGridStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 10,
};

const fieldContainer = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
};

const labelStyle = {
  fontSize: 13,
  color: "#555",
  fontWeight: "500",
};

const inputStyle = {
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #ccc",
  fontSize: 14,
  color: "#333",
  outline: "none",
  transition: "border-color 0.2s ease",
};

const buttonContainerStyle = {
  display: "flex",
  gap: 8,
  marginTop: 8,
  flexWrap: "wrap",
};

const buttonBase = {
  padding: "8px 12px",
  borderRadius: 6,
  border: "none",
  cursor: "pointer",
  fontSize: 14,
  fontWeight: 500,
  transition: "background-color 0.2s ease, transform 0.1s ease",
};

const buttonGreen = {
  backgroundColor: "#28a745",
  color: "white",
};

const buttonGray = {
  backgroundColor: "#6c757d",
  color: "white",
};

const buttonBlue = {
  backgroundColor: "#007bff",
  color: "white",
};

const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.4)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalContentStyle = {
  background: "white",
  padding: 24,
  borderRadius: 10,
  width: "90%",
  maxWidth: 500,
  boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
};
