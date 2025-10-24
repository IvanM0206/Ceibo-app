// Sidebar.jsx
import React from "react";
import '@fortawesome/fontawesome-free/css/all.min.css';

export default function Sidebar({
  persona,
  relaciones,
  onClose,
  onEditPerson,
  onEliminarRelacion,
  onEditarRelacion,
  onAgregarRelacion,
  onOrdenarArbol,
  onClickPerson,
  onVerMas, // callback para "Ver más"
  children,
}) {
  if (!persona) return null;

  return (
    <div
      className="sidebar-left"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 340,
        height: "100vh",
        background: "#fff",
        borderRight: "1px solid #ddd",
        padding: 16,
        zIndex: 60,
        overflowY: "auto",
        boxShadow: "2px 0 8px rgba(0,0,0,0.05)",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <button
          onClick={onClose}
          style={{
            border: "none",
            background: "transparent",
            color: "red",
            fontSize: 18,
            cursor: "pointer",
            padding: "6px 0px"
          }}
          title="Cerrar"
        >
          <i className="fa-solid fa-xmark"></i> Cerrar
        </button>
      </div>

      {/* Contenido dinámico */}
      {children ? (
        children
      ) : (
        <>
          {/* Perfil */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            {persona.fotoPerfil ? (
              <img
                src={persona.fotoPerfil}
                alt="Foto de perfil"
                style={{ width: 100, height: 100, borderRadius: "50%", objectFit: "cover", border: "2px solid #ddd" }}
              />
            ) : (
              <i
                className="fa-solid fa-user"
                style={{
                  fontSize: 65,
                  borderRadius: "50%",
                  border: "2px solid #ddd",
                  width: 100,
                  height: 100,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#f5f5f5",
                }}
              />
            )}
            <div>
              <div style={{ fontSize: 18, fontWeight: "600" }}>{persona.nombre} {persona.apellido}</div>
              <div style={{ fontSize: 14, color: "#666" }}>
                <i className="fa-solid fa-cake-candles" style={{ marginRight: 6 }}></i>
                {persona.fechaNacimiento || "Desconocida"}
              </div>
              <div style={{ fontSize: 14, color: "#666" }}>
                <i className="fa-solid fa-venus-mars" style={{ marginRight: 6 }}></i>
                {persona.sexo || "Desconocido"}
              </div>
            </div>
          </div>

          {/* Acciones sobre la persona */}
          <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
            <button
              onClick={onEditPerson}
              style={{
                padding: "6px 10px",
                background: "transparent",
                color: "#007bff",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                gap: 4
              }}
            >
              <i className="fa-solid fa-pen"></i> Editar
            </button>

            <button
              onClick={onVerMas}
              style={{
                padding: "6px 10px",
                background: "transparent",
                color: "#007bff",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                gap: 4
              }}
            >
              <i className="fa-solid fa-add"></i> Ver más
            </button>
          </div>

          <hr style={{ margin: "12px 0" }} />

          {/* Relaciones */}
          <div>
            <h4 style={{ marginBottom: 6 }}>Relaciones</h4>
            {relaciones.length === 0 && <div>No tiene relaciones</div>}
            {relaciones.map((r, i) => {
              const otherId = String(r.persona1Id) === String(persona.id) ? String(r.persona2Id) : String(r.persona1Id);
              const other = relaciones.find((p) => String(p.id) === otherId);
              console.log("other", other, "relaciones", relaciones);
              return (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid #eee" }}>
                  <div style={{ cursor: "pointer" }} onClick={() => onClickPerson(otherId)}>
                    <div style={{ fontWeight: "600" }}>{r.tipo}</div>
                    <div style={{ fontSize: 12 }}>{other ? `${other.nombre} ${other.apellido}` : `ID ${otherId}`}</div>
                  </div>
                  <div>
                    <button
                      onClick={() => onEditarRelacion(r)}
                      title="Editar relación"
                      style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: 16, marginRight: 6, color: "#007bff" }}
                    >
                      <i className="fa-solid fa-pen"></i>
                    </button>
                    <button
                      onClick={() => onEliminarRelacion(r)}
                      title="Eliminar relación"
                      style={{ background: "transparent", border: "none", cursor: "pointer", color: "red", fontSize: 16 }}
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <hr style={{ margin: "12px 0" }} />

          {/* Acciones adicionales */}
          <div>
            <button
              onClick={() => onAgregarRelacion(persona.id)}
              style={{ padding: "6px 10px", background: "#28a745", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}
            >
              <i className="fa-solid fa-plus"></i> Agregar relación
            </button>
            <button
              onClick={onOrdenarArbol}
              style={{ marginLeft: 8, padding: "6px 10px", background: "#6c757d", color: "white", border: "none", borderRadius: 6, cursor: "pointer" }}
            >
              <i className="fa-solid fa-rotate"></i> Ordenar árbol
            </button>
          </div>
        </>
      )}
    </div>
  );
}
