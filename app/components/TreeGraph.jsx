// TreeGraph.jsx
import React, { useEffect, useState } from "react";
import "@xyflow/react/dist/style.css";
import {
  ReactFlowProvider,
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  applyNodeChanges,
} from "@xyflow/react";

import { leerGedcom } from "../utils/gedcom";
import Modal from "../components/Modal";
import ModalSimple from "../components/ModalSimple.jsx";
import "../styles/TreeGraph.css";
import { useMemo, use } from "react";
import { getTreePeople } from "../services/get-trees";
import { getTreeRelationships } from "../services/get-relationships";
import { createPeople } from "../services/add-people";
import { addTreeMemberships } from "../services/add-people-to-tree";

function generarPosiciones(personas, relaciones) {
  const posiciones = {};
  const niveles = {}; // nivel por id
  const grupos = {}; // ids por nivel
  const hijosPorPadre = {};

  // Normalizar tipos
  const rels = relaciones.map((r) => {
    let tipo = r.tipo?.toLowerCase().trim();
    if (tipo === "parent") tipo = "padre-hijo";
    return { ...r, tipo };
  });

  // Construir mapa de hijos por padre
  rels.forEach((r) => {
    if (r.tipo.includes("hijo") || r.tipo.includes("parent")) {
      if (!hijosPorPadre[r.persona1Id]) hijosPorPadre[r.persona1Id] = [];
      hijosPorPadre[r.persona1Id].push(r.persona2Id);
    }
  });

  // Identificar raíces (personas sin padre)
  const hijos = new Set(rels.map((r) => r.persona2Id));
  const raices = personas.map((p) => p.id).filter((id) => !hijos.has(id));

  // Recorre recursivamente desde las raíces para asignar niveles
  function asignarNivel(id, nivel = 0) {
    niveles[id] = nivel;
    if (hijosPorPadre[id]) {
      hijosPorPadre[id].forEach((hijoId) => asignarNivel(hijoId, nivel + 1));
    }
  }
  raices.forEach((id) => asignarNivel(id, 0));

  // Agrupar ids por nivel
  Object.entries(niveles).forEach(([id, nivel]) => {
    if (!grupos[nivel]) grupos[nivel] = [];
    grupos[nivel].push(id);
  });

  // Espaciados configurables
  const xSpacing = 220;
  const ySpacing = 220;
  const yOffset = 0;

  // Distribuir horizontalmente centrado por nivel
  Object.entries(grupos).forEach(([nivel, ids]) => {
    const count = ids.length;
    const totalWidth = (count - 1) * xSpacing;
    const startX = -totalWidth / 2;

    ids.forEach((id, i) => {
      posiciones[id] = {
        x: startX + i * xSpacing,
        y: parseInt(nivel) * ySpacing + yOffset,
      };
    });
  });

  return posiciones;
}

function obtenerHermanos(foco, personas, relaciones) {
  // 1. Buscar padres de la persona foco
  const padres = personas.filter(
    (p) =>
      String(p.id) === String(foco.padreId) ||
      String(p.id) === String(foco.madreId)
  );

  // 2. Buscar hijos de esos padres
  let hijosDePadres = [];
  padres.forEach((padre) => {
    const hijos = relaciones
      .filter(
        (r) =>
          r.tipo.includes("hijo") && String(r.persona1Id) === String(padre.id)
      )
      .map((r) => personas.find((p) => String(p.id) === String(r.persona2Id)))
      .filter(Boolean);
    hijosDePadres = hijosDePadres.concat(hijos);
  });

  // 3. Quitar duplicados y a la persona foco
  const hermanos = hijosDePadres
    .filter((h) => String(h.id) !== String(foco.id)) // no me incluyo
    .filter((h, i, arr) => arr.findIndex((x) => x.id === h.id) === i); // únicos

  return hermanos;
}

function obtenerConyuges(foco, personas, relaciones) {
  // 1. Buscar hijos del foco
  const hijos = relaciones
    .filter(
      (r) => r.tipo.includes("hijo") && String(r.persona1Id) === String(foco.id)
    )
    .map((r) => personas.find((p) => String(p.id) === String(r.persona2Id)))
    .filter(Boolean);

  // 2. Buscar padres/madres de esos hijos
  let conyuges = [];
  hijos.forEach((hijo) => {
    if (hijo.padreId && String(hijo.padreId) !== String(foco.id)) {
      const padre = personas.find((p) => String(p.id) === String(hijo.padreId));
      if (padre) conyuges.push(padre);
    }
    if (hijo.madreId && String(hijo.madreId) !== String(foco.id)) {
      const madre = personas.find((p) => String(p.id) === String(hijo.madreId));
      if (madre) conyuges.push(madre);
    }
  });

  // 3. Quitar duplicados
  conyuges = conyuges.filter(
    (c, i, arr) => arr.findIndex((x) => x.id === c.id) === i
  );

  return conyuges;
}

function construirVistaFoco(focoId, personas, relaciones) {
  const foco = personas.find((p) => String(p.id) === String(focoId));
  if (!foco) return { nodes: [], edges: [] };

  const padres = personas.filter(
    (p) =>
      String(p.id) === String(foco.padreId) ||
      String(p.id) === String(foco.madreId)
  );

  const hijos = relaciones
    .filter(
      (r) => r.tipo.includes("hijo") && String(r.persona1Id) === String(focoId)
    )
    .map((r) => personas.find((p) => String(p.id) === String(r.persona2Id)))
    .filter(Boolean);

  const hermanos = obtenerHermanos(foco, personas, relaciones);

  const conyuges = obtenerConyuges(foco, personas, relaciones);

  const personasConRelaciones = new Set(
    relaciones.flatMap((r) => [String(r.persona1Id), String(r.persona2Id)])
  );

  const sinRelaciones = personas.filter(
    (p) => !personasConRelaciones.has(String(p.id))
  );

  const nodes = [];
  const edges = [];

  // Nodo foco
  nodes.push({
    id: foco.id,
    data: { label: `${foco.id}: ${foco.nombre} ${foco.apellido}` },
    position: { x: 300, y: 300 },
  });

  // Padres arriba
  padres.forEach((p, i) => {
    nodes.push({
      id: p.id,
      data: { label: `${p.id}: ${p.nombre} ${p.apellido}` },
      position: { x: 200 + i * 200, y: 100 },
    });
    edges.push({
      id: `e${p.id}-${foco.id}`,
      source: p.id,
      target: foco.id,
      type: "straight",
      style: { stroke: p.id === foco.padreId ? "blue" : "red" },
    });
  });

  // Hijos abajo
  hijos.forEach((h, i) => {
    nodes.push({
      id: h.id,
      data: { label: `${h.id}: ${h.nombre} ${h.apellido}` },
      position: { x: 200 + i * 200, y: 500 },
    });
    edges.push({
      id: `e${foco.id}-${h.id}`,
      source: foco.id,
      target: h.id,
      type: "straight",
      style: { stroke: "gray" },
    });
  });

  // Hermanos a la derecha
  hermanos.forEach((h, i) => {
    const offset = (i + 1) * 200; // separación horizontal hacia la derecha
    nodes.push({
      id: h.id,
      data: { label: `${h.id}: ${h.nombre} ${h.apellido}` },
      position: { x: 300 + offset, y: 300 }, // misma altura que foco, a la derecha
    });

    // Conectar con el padre (si existe)
    if (h.padreId) {
      edges.push({
        id: `e${h.padreId}-${h.id}`,
        source: h.padreId,
        target: h.id,
        type: "straight",
      });
    }

    // Conectar con la madre (si existe)
    if (h.madreId) {
      edges.push({
        id: `e${h.madreId}-${h.id}`,
        source: h.madreId,
        target: h.id,
        type: "straight",
      });
    }
  });

  // Cónyuges a la izquierda
  conyuges.forEach((c, i) => {
    const offset = (i + 1) * 200; // separación horizontal hacia la izquierda
    nodes.push({
      id: c.id,
      data: { label: `${c.id}: ${c.nombre} ${c.apellido}` },
      position: { x: 300 - offset, y: 300 }, // misma altura que foco, a la izquierda
    });

    // Cónyuges a la izquierda
    conyuges.forEach((c, i) => {
      const offset = (i + 1) * 200; // separación horizontal hacia la izquierda
      nodes.push({
        id: c.id,
        data: { label: `${c.nombre} ${c.apellido}` },
        position: { x: 300 - offset, y: 300 }, // misma altura que foco
      });

      // Conectar cónyuge con los hijos en común
      hijos.forEach((hijo) => {
        if (
          (hijo.padreId && String(hijo.padreId) === String(c.id)) ||
          (hijo.madreId && String(hijo.madreId) === String(c.id))
        ) {
          edges.push({
            id: `e${c.id}-${hijo.id}`,
            source: c.id,
            target: hijo.id,
            type: "straight",
          });
        }
      });
    });
  });

  sinRelaciones.forEach((p, i) => {
    nodes.push({
      id: p.id,
      data: { label: `${p.id}: ${p.nombre} ${p.apellido}` },
      position: { x: 50, y: 100 + i * 150 }, // bloque a la izquierda, separados verticalmente
    });
  });

  return { nodes, edges };
}

export default function TreeGraph({ treeId }) {
  const [modoFoco, setModoFoco] = useState(false);
  const [focoId, setFocoId] = useState(null);
  const [personasData, setPersonasData] = useState([]);
  const [relacionesData, setRelacionesData] = useState([]);

  const vistaFoco = useMemo(() => {
    return construirVistaFoco(focoId, personasData, relacionesData);
  }, [focoId, personasData, relacionesData]);

  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const [showPersonModal, setShowPersonModal] = useState(false);
  const [showRelationModal, setShowRelationModal] = useState(false);

  // ESTADOS!!!!!!!!!!!
  const [showEditModal, setShowEditModal] = useState(false);
  const [idParaEditar, setIdParaEditar] = useState("");
  const [personaEditando, setPersonaEditando] = useState(null);
  const [editValues, setEditValues] = useState({
    nombre: "",
    apellido: "",
    fechaNacimiento: "",
  });
  const [verRelaciones, setVerRelaciones] = useState(false);

  const [newPerson, setNewPerson] = useState({
    nombre: "",
    apellido: "",
    fecha: "",
  });
  const [newRelation, setNewRelation] = useState({
    tipo: "padre-hijo",
    persona1Id: "",
    persona2Id: "",
  });

  // cargar archivo GEDCOM
  const handleFile = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (nodes.length > 0) {
      alert("Ya hay personas cargadas. Limpia antes de cargar otro GEDCOM.");
      return;
    }

    leerGedcom(file, (personas, relaciones) => {
      setPersonasData(personas);
      setRelacionesData(relaciones);

      const posiciones = generarPosiciones(personas, relaciones);

      const newNodes = personas.map((p) => ({
        data: {
          label: `${p.id}: ${p.nombre} ${p.apellido} (${
            p.fechaNacimiento || "?"
          })`,
        },
        position: posiciones[p.id] || { x: 0, y: 0 },
      }));

      const colorMap = { "padre-hijo": "blue", "madre-hijo": "red" };
      const newEdges = relaciones.map((r, index) => ({
        id: `e${index}`,
        source: r.persona1Id,
        target: r.persona2Id,
        style: { stroke: colorMap[r.tipo] || "black" },
        type: "straight",
      }));

      setNodes(newNodes);
      setEdges(newEdges);
    });
  };

  function cargarPersonaPorId() {
    const persona = personasData.find((p) => String(p.id) === idParaEditar);
    if (persona) {
      setPersonaEditando(persona);
      setEditValues({
        nombre: persona.nombre,
        apellido: persona.apellido,
        fechaNacimiento: persona.fechaNacimiento || "",
      });
    } else {
      alert("No se encontró esa persona");
    }
  }

  function eliminarPersona() {
    if (!personaEditando) return;

    const id = personaEditando.id;

    setPersonasData((prev) => prev.filter((p) => p.id !== id));
    setRelacionesData((prev) =>
      prev.filter((r) => r.persona1Id !== id && r.persona2Id !== id)
    );
    setEdges((prev) => prev.filter((e) => e.source !== id && e.target !== id));
    setNodes((prev) => prev.filter((n) => n.id !== id));

    // Limpiar estados y cerrar modal
    setShowEditModal(false);
    setPersonaEditando(null);
    setIdParaEditar("");
    setVerRelaciones(false);
  }

  function guardarEdicion() {
    const id = personaEditando.id;

    setPersonasData((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...editValues } : p))
    );

    setNodes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              data: {
                label: `${id}: ${editValues.nombre} ${editValues.apellido} (${
                  editValues.fechaNacimiento || "?"
                })`,
              },
            }
          : n
      )
    );
  }

  function eliminarRelacion(relacion) {
    setRelacionesData((prev) =>
      prev.filter(
        (r) =>
          !(
            r.persona1Id === relacion.persona1Id &&
            r.persona2Id === relacion.persona2Id &&
            r.tipo === relacion.tipo
          )
      )
    );

    setEdges((prev) =>
      prev.filter(
        (e) =>
          !(
            e.source === relacion.persona1Id && e.target === relacion.persona2Id
          )
      )
    );
  }

  // guardar persona
  const savePerson = async () => {
    try {
      // Validación básica
      if (!newPerson.nombre || !newPerson.apellido) {
        alert("Debe completar nombre y apellido");
        return;
      }

      // Crear en backend
      const personasCreadas = await createPeople([
        {
          firstName: newPerson.nombre,
          lastName: newPerson.apellido,
          birthDate: newPerson.fecha || null,
          gender: null,
        },
      ]);

      const personaCreada = personasCreadas[0];

      // Vincular con el árbol
      await addTreeMemberships([{ personId: personaCreada.id }], treeId);

      // Si todo salió bien, reflejar en el frontend
      const newNode = {
        id: String(personaCreada.id),
        data: {
          label: `${personaCreada.id}: ${personaCreada.firstName} ${
            personaCreada.lastName
          } (${personaCreada.birthDate || "?"})`,
        },
        position: {
          x: 150 * (nodes.length % 5),
          y: Math.floor(nodes.length / 5) * 150,
        },
      };

      setNodes((prev) => [...prev, newNode]);
      setPersonasData((prev) => [
        ...prev,
        {
          id: personaCreada.id,
          nombre: personaCreada.firstName,
          apellido: personaCreada.lastName,
          fechaNacimiento: personaCreada.birthDate,
          padreId: null,
          madreId: null,
        },
      ]);

      setShowPersonModal(false);
      setNewPerson({ nombre: "", apellido: "", fecha: "" });
    } catch (error) {
      console.error("Error al crear persona:", error);
      alert("Hubo un error al crear la persona en el servidor.");
    }
  };

  // guardar relación
  const saveRelation = () => {
    if (
      !nodes.find((n) => n.id === newRelation.persona1Id) ||
      !nodes.find((n) => n.id === newRelation.persona2Id)
    ) {
      alert("Alguno de los IDs no existe");
      return;
    }

    const newEdge = {
      id: `e${edges.length + 1}`,
      source: newRelation.persona1Id,
      target: newRelation.persona2Id,
      type: "straight",
      style: { stroke: newRelation.tipo === "padre-hijo" ? "blue" : "red" },
    };

    setEdges([...edges, newEdge]);
    setShowRelationModal(false);
    setNewRelation({ tipo: "padre-hijo", persona1Id: "", persona2Id: "" });

    setRelacionesData((prev) => [
      ...prev,
      {
        tipo: newRelation.tipo,
        persona1Id: newRelation.persona1Id,
        persona2Id: newRelation.persona2Id,
      },
    ]);

    // Y actualizá padreId o madreId del hijo en personasData
    setPersonasData((prev) =>
      prev.map((p) =>
        p.id === newRelation.persona2Id
          ? {
              ...p,
              padreId:
                newRelation.tipo === "padre-hijo"
                  ? newRelation.persona1Id
                  : p.padreId,
              madreId:
                newRelation.tipo === "madre-hijo"
                  ? newRelation.persona1Id
                  : p.madreId,
            }
          : p
      )
    );
  };

  const handleNodesChange = (changes) => {
    setNodes((nds) => applyNodeChanges(changes, nds));
  };

  const personasMap = Object.fromEntries(
    personasData.map((p) => [String(p.id), p])
  );

  async function fetchTreePeople(id) {
    try {
      const dataPeople = await getTreePeople(id);
      const dataRelationship = await getTreeRelationships(id);

      const relaciones = dataRelationship.map((r) => {
        let tipo = r.tipo?.toLowerCase().trim();
        if (tipo === "parent") tipo = "padre-hijo"; // normaliza
        return { ...r, tipo };
      });

      const data = { personas: dataPeople, relaciones: relaciones };

      // Update state with fetched data if available
      if (data && data.personas && data.relaciones) {
        setPersonasData(data.personas);
        setRelacionesData(data.relaciones);

        const posiciones = generarPosiciones(data.personas, data.relaciones);

        const newNodes = data.personas.map((p) => ({
          id: String(p.id),
          data: {
            label: `${p.id}: ${p.nombre} ${p.apellido} (${
              p.fechaNacimiento || "?"
            })`,
          },
          position: posiciones[p.id] || { x: 0, y: 0 },
        }));

        const colorMap = { "padre-hijo": "blue", "madre-hijo": "red" };
        const newEdges = data.relaciones.map((r, index) => ({
          id: `e${index}`,
          source: r.persona1Id,
          target: r.persona2Id,
          style: { stroke: colorMap[r.tipo] || "black" },
          type: "straight",
        }));

        setNodes(newNodes);
        setEdges(newEdges);
      }
    } catch (err) {
      console.error("Error fetching tree data:", err);
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      await fetchTreePeople(treeId);
    };
    fetchData();
  }, [treeId]);

  return (
    <ReactFlowProvider>
      <div className="h-full w-full relative">
        {nodes.length === 0 && (
          <input type="file" accept=".ged" onChange={handleFile} />
        )}
        <button onClick={() => setModoFoco(!modoFoco)}>
          {modoFoco ? "Ver árbol completo" : "Ver modo foco"}
        </button>
        <button onClick={() => setShowPersonModal(true)}>
          Agregar persona
        </button>
        <button onClick={() => setShowRelationModal(true)}>
          Agregar relación
        </button>
        <button onClick={() => setShowEditModal(true)}>Editar persona</button>
        <button
          onClick={() => {
            const nuevasPosiciones = generarPosiciones(
              personasData,
              relacionesData
            ); // tu función
            const nodesActualizados = nodes.map((n) => ({
              ...n,
              position: nuevasPosiciones[n.id] || n.position,
            }));
            setNodes(nodesActualizados);
          }}
        >
          Ordenar árbol
        </button>
        <div className="reactflow-wrapper">
          {modoFoco && focoId ? (
            <ReactFlow
              nodes={vistaFoco.nodes}
              edges={vistaFoco.edges}
              onNodeClick={(e, node) => setFocoId(node.id)}
              fitView
            >
              <MiniMap />
              <Controls />
              <Background />
            </ReactFlow>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={handleNodesChange}
              fitView
              nodesDraggable={true}
              nodesConnectable={false}
              elementsSelectable={true}
            >
              <MiniMap />
              <Controls />
              <Background />
            </ReactFlow>
          )}
        </div>
        // MODAL DE EDITAR!!
        {showEditModal && (
          <ModalSimple
            title="Editar persona"
            onClose={() => {
              setShowEditModal(false);
              setPersonaEditando(null); // resetear al salir
            }}
            onSubmit={() => {}}
          >
            {!personaEditando ? (
              <>
                <input
                  placeholder="ID de la persona"
                  value={idParaEditar}
                  onChange={(e) => setIdParaEditar(e.target.value)}
                />
                <button onClick={cargarPersonaPorId}>Cargar</button>
              </>
            ) : (
              <>
                <input
                  placeholder="Nombre"
                  value={editValues.nombre}
                  onChange={(e) =>
                    setEditValues({ ...editValues, nombre: e.target.value })
                  }
                />
                <input
                  placeholder="Apellido"
                  value={editValues.apellido}
                  onChange={(e) =>
                    setEditValues({ ...editValues, apellido: e.target.value })
                  }
                />
                <input
                  placeholder="Fecha nacimiento (YYYY-MM-DD)"
                  value={editValues.fechaNacimiento}
                  onChange={(e) =>
                    setEditValues({
                      ...editValues,
                      fechaNacimiento: e.target.value,
                    })
                  }
                />

                <button onClick={guardarEdicion}>Guardar</button>
                <button
                  onClick={() => setVerRelaciones(!verRelaciones)}
                  style={{ marginLeft: "10px" }}
                >
                  {verRelaciones ? "Ocultar relaciones" : "Ver relaciones"}
                </button>
                <button
                  onClick={eliminarPersona}
                  style={{
                    marginTop: "10px",
                    backgroundColor: "#fdd",
                    color: "red",
                  }}
                >
                  Eliminar persona
                </button>

                {verRelaciones && (
                  <div style={{ marginTop: "15px" }}>
                    <h4>Relaciones</h4>
                    {relacionesData
                      .filter(
                        (r) =>
                          r.persona1Id === personaEditando.id ||
                          r.persona2Id === personaEditando.id
                      )
                      .map((r, i) => {
                        const p1 = personasMap[String(r.persona1Id)];
                        const p2 = personasMap[String(r.persona2Id)];

                        const nombre1 = p1
                          ? `${p1.nombre} ${p1.apellido}`
                          : `ID ${r.persona1Id}`;
                        const nombre2 = p2
                          ? `${p2.nombre} ${p2.apellido}`
                          : `ID ${r.persona2Id}`;

                        return (
                          <div
                            key={i}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              marginBottom: "5px",
                            }}
                          >
                            <span>
                              {r.tipo}: {nombre1} → {nombre2}
                            </span>
                            <button
                              onClick={() => eliminarRelacion(r)}
                              style={{ color: "red" }}
                            >
                              ❌
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </>
            )}
          </ModalSimple>
        )}
        {/* Modal Persona */}
        {showPersonModal && (
          <Modal
            title="Agregar Persona"
            onClose={() => setShowPersonModal(false)}
            onSubmit={savePerson}
          >
            <input
              placeholder="Nombre"
              value={newPerson.nombre}
              onChange={(e) =>
                setNewPerson({ ...newPerson, nombre: e.target.value })
              }
            />
            <input
              placeholder="Apellido"
              value={newPerson.apellido}
              onChange={(e) =>
                setNewPerson({ ...newPerson, apellido: e.target.value })
              }
            />
            <input
              placeholder="Fecha nacimiento (YYYY-MM-DD)"
              value={newPerson.fecha}
              onChange={(e) =>
                setNewPerson({ ...newPerson, fecha: e.target.value })
              }
            />
          </Modal>
        )}
        {/* Modal Relación */}
        {showRelationModal && (
          <Modal
            title="Agregar Relación"
            onClose={() => setShowRelationModal(false)}
            onSubmit={saveRelation}
          >
            <select
              value={newRelation.tipo}
              onChange={(e) =>
                setNewRelation({ ...newRelation, tipo: e.target.value })
              }
            >
              <option value="padre-hijo">Padre - Hijo</option>
              <option value="madre-hijo">Madre - Hijo</option>
            </select>
            <input
              placeholder="ID Padre/Madre"
              value={newRelation.persona1Id}
              onChange={(e) =>
                setNewRelation({ ...newRelation, persona1Id: e.target.value })
              }
            />
            <input
              placeholder="ID Hijo"
              value={newRelation.persona2Id}
              onChange={(e) =>
                setNewRelation({ ...newRelation, persona2Id: e.target.value })
              }
            />
          </Modal>
        )}
        {modoFoco && (
          <div
            className="sidebar"
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              width: "200px",
              background: "#f0f0f0",
              height: "100vh",
              overflowY: "auto",
              padding: "10px",
            }}
          >
            <h3>Elegir foco</h3>
            {personasData.map((p) => (
              <div
                key={p.id}
                style={{ cursor: "pointer", marginBottom: "5px" }}
                onClick={() => setFocoId(p.id)}
              >
                {p.nombre} {p.apellido}
              </div>
            ))}
          </div>
        )}
      </div>
    </ReactFlowProvider>
  );
}
