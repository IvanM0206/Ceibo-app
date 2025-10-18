// components/FormularioPersona.jsx
import React from "react";

export default function FormCreatePerson({
  modo = "crear",
  values,
  setValues,
  onSubmit,
  onCancel,
}) {
  const isEditar = modo === "editar";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h3>{isEditar ? "Editar persona" : "Crear persona"}</h3>

      <input
        type="text"
        placeholder="Nombre"
        value={values.nombre || undefined}
        onChange={(e) => setValues({ ...values, nombre: e.target.value })}
        style={{
          padding: 6,
          borderRadius: 4,
          border: "1px solid #ccc",
        }}
      />

      <input
        type="text"
        placeholder="Apellido"
        value={values.apellido || undefined}
        onChange={(e) => setValues({ ...values, apellido: e.target.value })}
        style={{
          padding: 6,
          borderRadius: 4,
          border: "1px solid #ccc",
        }}
      />

      <input
        type="date"
        placeholder="Fecha de nacimiento"
        value={values.fechaNacimiento || undefined}
        onChange={(e) =>
          setValues({ ...values, fechaNacimiento: e.target.value })
        }
        style={{
          padding: 6,
          borderRadius: 4,
          border: "1px solid #ccc",
        }}
      />

      <select
        value={values.genero || undefined}
        onChange={(e) => setValues({ ...values, genero: e.target.value })}
        style={{
          padding: 6,
          borderRadius: 4,
          border: "1px solid #ccc",
        }}
      >
        <option value="">Seleccionar sexo</option>
        <option value="Male">Masculino</option>
        <option value="Female">Femenino</option>
        <option value="Other">Otro</option>
      </select>

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <button
          onClick={onSubmit}
          style={{
            padding: "6px 10px",
            backgroundColor: "#28a745",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          {isEditar ? "Guardar cambios" : "Crear y vincular"}
        </button>

        <button
          onClick={onCancel}
          style={{
            padding: "6px 10px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
