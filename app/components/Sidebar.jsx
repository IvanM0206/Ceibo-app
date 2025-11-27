// Sidebar.jsx
import React, { useState } from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function Sidebar({
  persona,
  relaciones,
  onClose,
  onMoreInfo,
  onEditPerson,
  onDeletePeople,
  onEliminarRelacion,
  onAgregarRelacion,
  onAgregarRelacionConExistente,
  onClickPerson,
  activePlus,
  openCreatePersonModal,
  children,
  personas,
}) {
  const [showAgregarRelacionButton, setShowAgregarRelacionButton] =
    useState(true);

  return (
    <div
      className="sidebar-left"
      style={{
        position: "fixed",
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <button
          onClick={onClose}
          style={{
            border: "none",
            background: "transparent",
            color: "red",
            fontSize: 18,
            cursor: "pointer",
            padding: "6px 0px",
          }}
          title="Cerrar"
        >
          <i className="fa-solid fa-xmark"></i> Cerrar
        </button>
      </div>

      {/* Contenido */}
      {children ? (
        children
      ) : (
        <>
          {/* Perfil */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 16,
            }}
          >
            {persona.fotoPerfil ? (
              <img
                src={persona.fotoPerfil}
                alt="Foto de perfil"
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #ddd",
                }}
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
              <div style={{ fontSize: 18, fontWeight: "600" }}>
                {persona.first_name} {persona.last_name}
              </div>
              <div style={{ fontSize: 14, color: "#666" }}>
                <i
                  className="fa-solid fa-cake-candles"
                  style={{ marginRight: 6 }}
                ></i>
                {persona.birth_date || "Desconocida"}
              </div>
              <div style={{ fontSize: 14, color: "#666" }}>
                <i
                  className="fa-solid fa-venus-mars"
                  style={{ marginRight: 6 }}
                ></i>
                {persona.gender === "Male"
                  ? "Masculino"
                  : persona.gender === "Female"
                  ? "Femenino"
                  : persona.gender === "Other"
                  ? "Otro"
                  : "Desconocido"}
              </div>
            </div>
          </div>

          {/* Acciones */}
          <div style={{ marginTop: 8, display: "flex", gap: 5 }}>
            <button
              onClick={onMoreInfo}
              style={{
                padding: "6px 10px",
                background: "transparent",
                color: "#4800ffff",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <i className="fa-solid fa-eye"></i> Más info
            </button>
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
                gap: 4,
              }}
            >
              <i className="fa-solid fa-pen"></i> Editar
            </button>
            <button
              onClick={onDeletePeople}
              style={{
                padding: "6px 10px",
                background: "transparent",
                color: "red",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 14,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <i className="fa-solid fa-trash"></i> Eliminar
            </button>
          </div>

          <hr style={{ margin: "12px 0" }} />
          <div style={{ marginTop: 12 }}>
            {showAgregarRelacionButton ? (
              <button
                onClick={() => {
                  onAgregarRelacion(persona.id);
                  setShowAgregarRelacionButton((prev) => !prev);
                  console.log(showAgregarRelacionButton, "LLL");
                }}
                style={{
                  padding: "6px 12px",
                  background: "#28a745",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontSize: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <i className="fa-solid fa-plus"></i>
                <span>Agregar relación</span>
              </button>
            ) : (
              <button
                onClick={() => setShowAgregarRelacionButton((prev) => !prev)}
                style={{
                  padding: "6px 12px",
                  background: "#dc3545",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontSize: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <i className="fa-solid fa-xmark"></i>
                <span>Cancelar</span>
              </button>
            )}
            {!showAgregarRelacionButton && (
              <div
                style={{
                  marginTop: 8,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <button
                  onClick={() => onAgregarRelacionConExistente(activePlus)}
                  style={{
                    background: "#c1daf3ff",
                    border: "1px solid #ccc",
                    borderRadius: 6,
                    padding: "6px 10px",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 14,
                    color: "#333",
                  }}
                >
                  Agregar con persona existente
                </button>

                <button
                  onClick={() => openCreatePersonModal("hijo", activePlus)}
                  style={{
                    background: "#c1daf3ff",
                    border: "1px solid #ccc",
                    borderRadius: 6,
                    padding: "6px 10px",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 14,
                    color: "#333",
                  }}
                >
                  Crear nuevo hijo
                </button>
                <button
                  onClick={() => openCreatePersonModal("padre", activePlus)}
                  style={{
                    background: "#c1daf3ff",
                    border: "1px solid #ccc",
                    borderRadius: 6,
                    padding: "6px 10px",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 14,
                    color: "#333",
                  }}
                >
                  Crear nuevo padre
                </button>
              </div>
            )}
          </div>
          <hr style={{ margin: "12px 0" }} />

          {/* Relaciones */}
          <div>
            <h4 style={{ marginBottom: 6 }}>Relaciones</h4>

            <div
              style={{
                maxHeight: 250,
                overflowY: "auto",
                border: "1px solid #eee",
                borderRadius: 6,
                padding: "4px 8px",
                background: "#fafafa",
              }}
            >
              {relaciones.length === 0 && <div>No tiene relaciones</div>}

              {relaciones.map((r, i) => {
                const otherId =
                  String(r.persona1Id) === String(persona.id)
                    ? String(r.persona2Id)
                    : String(r.persona1Id);

                const other = personas.find(
                  (p) => String(p.id) === String(otherId)
                );

                const nombreCompleto = other
                  ? `${other.first_name ?? ""} ${other.last_name ?? ""}`.trim()
                  : "Desconocido";

                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "6px 0",
                      borderBottom: "1px solid #eee",
                    }}
                  >
                    <div
                      style={{ cursor: "pointer" }}
                      onClick={() => onClickPerson(otherId)}
                    >
                      <div style={{ fontWeight: "600", fontSize: 15 }}>
                        {nombreCompleto}
                      </div>
                      <div style={{ fontSize: 13, color: "#555" }}>
                        {r.tipo}
                      </div>
                    </div>

                    <button
                      onClick={() => onEliminarRelacion(r)}
                      title="Eliminar relación"
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "red",
                        fontSize: 16,
                      }}
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
