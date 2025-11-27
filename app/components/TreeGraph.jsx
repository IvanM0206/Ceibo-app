// TreeGraph.jsx
import React, {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";
import "@fortawesome/fontawesome-free/css/all.min.css";

import FormCreatePerson from "../components/FormCreatePerson";
import FormEditPerson from "../components/FormEditPerson";
import PersonInfo from "../components/PersonInfo";

import Sidebar from "../components/Sidebar";

import "@xyflow/react/dist/style.css";
import {
  ReactFlowProvider,
  ReactFlow,
  Controls,
  Background,
  applyNodeChanges,
  useReactFlow,
  Handle,
  Position,
} from "@xyflow/react";

import { leerGedcom } from "../utils/gedcom";
import "../styles/TreeGraph.css";

import { getTreePeople } from "../services/get-trees";
import { getTreeRelationships } from "../services/get-relationships";
import { createPeople } from "../services/add-people";
import { addTreeMemberships } from "../services/add-people-to-tree";
import { modifyPerson } from "../services/modify-person";
import { addRelationship } from "../services/add-relationships";
import { deleteRelationship } from "../services/delete-relationship";
import { deletePeopleFromTree, deletePeople } from "../services/delete-people";
import CreateRelationshipForm from "../components/FormCreateRelationship";

function PersonNode({ data, selected, id }) {
  const isFocal = data.isFocal || false;
  const gender = data.gender || "unknown";

  // Colores
  let borderColor = "#9ca3af";

  if (gender === "male" || gender === "hombre") {
    borderColor = "#3b82f6";
  } else if (gender === "female" || gender === "mujer") {
    borderColor = "#ec4899";
  }

  return (
    <div
      className={`person-node ${isFocal ? "focal-node" : ""} ${
        selected ? "selected-node" : ""
      }`}
      style={{
        background: `linear-gradient(135deg, ${
          gender === "male" || gender === "hombre"
            ? "rgba(59, 130, 246, 0.1)"
            : gender === "female" || gender === "mujer"
            ? "rgba(236, 72, 153, 0.1)"
            : "rgba(156, 163, 175, 0.1)"
        }, ${
          gender === "male" || gender === "hombre"
            ? "rgba(59, 130, 246, 0.05)"
            : gender === "female" || gender === "mujer"
            ? "rgba(236, 72, 153, 0.05)"
            : "rgba(156, 163, 175, 0.05)"
        })`,
        border: isFocal ? `3px solid #fbbf24` : `2px solid ${borderColor}`,
        borderRadius: "12px",
        padding: "12px 16px",
        minWidth: "140px",
        boxShadow: isFocal
          ? "0 0 24px rgba(251, 191, 36, 0.5), 0 4px 16px rgba(0, 0, 0, 0.1)"
          : selected
          ? "0 4px 12px rgba(0, 0, 0, 0.15)"
          : "0 2px 8px rgba(0, 0, 0, 0.1)",
        transition: "all 0.2s ease",
        cursor: "pointer",
        position: "relative",
        backdropFilter: "blur(10px)",
      }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <div
        style={{
          fontWeight: isFocal ? "600" : "500",
          fontSize: isFocal ? "15px" : "14px",
          color: "#1f2937",
          textAlign: "center",
          lineHeight: "1.4",
          wordBreak: "break-word",
        }}
      >
        {data.label}
      </div>
      {data.birthDate && (
        <div
          style={{
            fontSize: "11px",
            color: "#6b7280",
            textAlign: "center",
            marginTop: "4px",
            fontStyle: "italic",
          }}
        >
          {data.birthDate}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
}

const nodeTypes = {
  personNode: PersonNode,
};

// --- helpers ---
function generarPosiciones(personas, relaciones) {
  const people = personas.map((p) => ({ ...p, id: String(p.id) }));
  const ids = people.map((p) => p.id);

  const parentsOf = {};
  const childrenOf = {};
  ids.forEach((id) => {
    parentsOf[id] = [];
    childrenOf[id] = [];
  });

  // Ejes
  (relaciones || []).forEach((r) => {
    const tipo = (r.tipo || "").toLowerCase();
    if (
      tipo.includes("hijo") ||
      tipo.includes("padre") ||
      tipo.includes("parent")
    ) {
      const parent = String(r.persona1Id);
      const child = String(r.persona2Id);
      if (ids.includes(parent) && ids.includes(child)) {
        if (!childrenOf[parent].includes(child)) childrenOf[parent].push(child);
        if (!parentsOf[child].includes(parent)) parentsOf[child].push(parent);
      }
    }
  });

  people.forEach((p) => {
    const id = p.id;
    const padreId = p.padreId ?? p.padre ?? p.fatherId;
    const madreId = p.madreId ?? p.madre ?? p.motherId;
    if (padreId) {
      const parent = String(padreId);
      if (ids.includes(parent)) {
        if (!parentsOf[id].includes(parent)) parentsOf[id].push(parent);
        if (!childrenOf[parent].includes(id)) childrenOf[parent].push(id);
      }
    }
    if (madreId) {
      const parent = String(madreId);
      if (ids.includes(parent)) {
        if (!parentsOf[id].includes(parent)) parentsOf[id].push(parent);
        if (!childrenOf[parent].includes(id)) childrenOf[parent].push(id);
      }
    }
  });

  // Raíces (nodos sin padres)
  const roots = ids.filter((id) => (parentsOf[id] || []).length === 0);
  if (roots.length === 0 && ids.length > 0) {
    roots.push(ids[0]);
  }

  // Niveles
  const niveles = {};
  ids.forEach((id) => (niveles[id] = undefined));
  roots.forEach((r) => (niveles[r] = 0));

  const maxIter = ids.length + 5;
  let changed = true;
  let iter = 0;
  while (changed && iter < maxIter) {
    changed = false;
    iter++;

    ids.forEach((id) => {
      const pList = parentsOf[id] || [];
      if (pList.length === 0) {
        if (niveles[id] === undefined) {
          niveles[id] = 0;
          changed = true;
        }
      } else {
        const parentLevels = pList
          .map((pid) => niveles[pid])
          .filter((v) => v !== undefined);
        if (parentLevels.length > 0) {
          const target = Math.min(...parentLevels) + 1;
          if (niveles[id] === undefined || niveles[id] > target) {
            niveles[id] = target;
            changed = true;
          }
        }
      }
    });

    ids.forEach((id) => {
      const kids = childrenOf[id] || [];
      const kidLevels = kids
        .map((k) => niveles[k])
        .filter((v) => v !== undefined);
      if (kidLevels.length > 0) {
        const targetParentMax = Math.min(...kidLevels) - 1;
        if (targetParentMax !== undefined) {
          if (niveles[id] === undefined || niveles[id] > targetParentMax) {
            niveles[id] = targetParentMax;
            changed = true;
          }
        }
      }
    });
  }

  // No hay niveles negativos ni indefinidos
  const minNivel = Math.min(
    ...Object.values(niveles).map((v) => (v === undefined ? Infinity : v))
  );
  if (minNivel === Infinity) {
    ids.forEach((id) => (niveles[id] = 0));
  } else if (minNivel < 0) {
    const shift = -minNivel;
    ids.forEach((id) => {
      if (niveles[id] === undefined) niveles[id] = 0;
      else niveles[id] = niveles[id] + shift;
    });
  } else {
    ids.forEach((id) => {
      if (niveles[id] === undefined) niveles[id] = 0;
    });
  }

  // Alinear hermanos
  const siblingGroups = new Map();

  ids.forEach((id) => {
    const parents = (parentsOf[id] || []).slice().sort();
    if (parents.length > 0) {
      const parentKey = parents.join("|");
      if (!siblingGroups.has(parentKey)) {
        siblingGroups.set(parentKey, new Set());
      }
      siblingGroups.get(parentKey).add(id);
    }
  });

  siblingGroups.forEach((siblingSet) => {
    if (siblingSet.size > 1) {
      const siblings = Array.from(siblingSet);
      const siblingLevels = siblings
        .map((s) => niveles[s])
        .filter((v) => v !== undefined);

      if (siblingLevels.length > 0) {
        const commonLevel = Math.min(...siblingLevels);
        siblings.forEach((siblingId) => {
          niveles[siblingId] = commonLevel;
        });
      }
    }
  });

  // Parejas / cónyuges
  const couples = new Map();
  const coupleGroups = new Set();

  ids.forEach((childId) => {
    const parents = parentsOf[childId] || [];
    if (parents.length === 2) {
      const [p1, p2] = parents.sort();
      const coupleKey = `${p1}|${p2}`;
      if (!coupleGroups.has(coupleKey)) {
        coupleGroups.add(coupleKey);
        couples.set(p1, p2);
        couples.set(p2, p1);
      }
    }
  });
  const grupos = {};
  ids.forEach((id) => {
    const lvl = niveles[id];
    if (!grupos[lvl]) grupos[lvl] = [];
    grupos[lvl].push(id);
  });

  function keyPorFamilia(id) {
    const pList = (parentsOf[id] || []).slice().sort();
    if (pList.length === 0) return id;
    return pList.join("|");
  }

  Object.keys(grupos).forEach((lvKey) => {
    const lv = parseInt(lvKey, 10);
    const nodes = grupos[lv];

    if (!grupos[lv - 1]) {
      nodes.sort((a, b) => a.localeCompare(b));
      return;
    }

    const padreIndex = {};
    const padresNivelArriba = grupos[lv - 1];

    padresNivelArriba.forEach((p, i) => {
      padreIndex[p] = i;
    });

    nodes.sort((a, b) => {
      const pa = parentsOf[a] || [];
      const pb = parentsOf[b] || [];

      const avgA =
        pa.length > 0
          ? pa.map((p) => padreIndex[p] ?? -1).reduce((x, y) => x + y, 0) /
            pa.length
          : -1;

      const avgB =
        pb.length > 0
          ? pb.map((p) => padreIndex[p] ?? -1).reduce((x, y) => x + y, 0) /
            pb.length
          : -1;

      if (avgA !== avgB) return avgA - avgB;

      return a.localeCompare(b);
    });
  });

  // Posiciones y espaciado
  const xSpacing = 220;
  const coupleSpacing = 220;
  const ySpacing = 220;
  const posiciones = {};

  Object.keys(grupos).forEach((lvKey) => {
    const lv = parseInt(lvKey, 10);
    const nodes = grupos[lv];

    const orderedNodes = [...nodes];
    const processedCouples = new Set();

    // Alinear parejas
    nodes.forEach((id, index) => {
      if (processedCouples.has(id)) return;

      if (couples.has(id)) {
        const partner = couples.get(id);
        const partnerIndex = orderedNodes.indexOf(partner);

        if (partnerIndex !== -1 && partnerIndex !== index + 1) {
          const currentIndex = orderedNodes.indexOf(id);
          const partnerCurrentIndex = orderedNodes.indexOf(partner);

          orderedNodes.splice(partnerCurrentIndex, 1);

          const insertIndex =
            currentIndex < partnerCurrentIndex
              ? currentIndex + 1
              : currentIndex + 1;
          orderedNodes.splice(insertIndex, 0, partner);

          processedCouples.add(id);
          processedCouples.add(partner);
        } else if (partnerIndex === index + 1) {
          processedCouples.add(id);
          processedCouples.add(partner);
        }
      }
    });

    // Posiciones con parejas
    let currentX = 0;
    const positionsForLevel = {};
    let i = 0;

    while (i < orderedNodes.length) {
      const id = orderedNodes[i];
      const nextId = orderedNodes[i + 1];

      const isCouple = couples.has(id) && couples.get(id) === nextId;

      if (isCouple && nextId) {
        positionsForLevel[id] = currentX;
        positionsForLevel[nextId] = currentX + coupleSpacing;
        currentX += coupleSpacing + xSpacing;
        i += 2;
      } else {
        positionsForLevel[id] = currentX;
        currentX += xSpacing;
        i += 1;
      }
    }

    // Centrar
    const maxX = Math.max(...Object.values(positionsForLevel), 0);
    const minX = Math.min(...Object.values(positionsForLevel), 0);
    const offsetX = -(minX + maxX) / 2;

    orderedNodes.forEach((id) => {
      posiciones[id] = {
        x: Math.round(positionsForLevel[id] + offsetX),
        y: lv * ySpacing,
      };
    });
  });

  return posiciones;
}

function obtenerHermanos(foco, personas, relaciones) {
  const padres = personas.filter(
    (p) =>
      String(p.id) === String(foco.padreId) ||
      String(p.id) === String(foco.madreId)
  );

  let hijosDePadres = [];
  padres.forEach((padre) => {
    const hijos = relaciones
      .filter(
        (r) =>
          r.tipo?.includes("hijo") && String(r.persona1Id) === String(padre.id)
      )
      .map((r) => personas.find((p) => String(p.id) === String(r.persona2Id)))
      .filter(Boolean);
    hijosDePadres = hijosDePadres.concat(hijos);
  });

  const hermanos = hijosDePadres
    .filter((h) => String(h.id) !== String(foco.id))
    .filter((h, i, arr) => arr.findIndex((x) => x.id === h.id) === i);

  return hermanos;
}

function obtenerConyuges(foco, personas, relaciones) {
  const hijos = relaciones
    .filter(
      (r) =>
        r.tipo?.includes("hijo") && String(r.persona1Id) === String(foco.id)
    )
    .map((r) => personas.find((p) => String(p.id) === String(r.persona2Id)))
    .filter(Boolean);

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

  conyuges = conyuges.filter(
    (c, i, arr) => arr.findIndex((x) => x.id === c.id) === i
  );

  return conyuges;
}

// Filtrar vista foco (parientes de sangre)
function encontrarParientesSanguineos(focalPersonId, personas, relaciones) {
  const parientesIds = new Set([String(focalPersonId)]);
  const personasById = Object.fromEntries(
    personas.map((p) => [String(p.id), p])
  );

  function getParents(personId) {
    const parents = [];
    const person = personasById[String(personId)];
    if (!person) return parents;

    if (person.padreId) parents.push(String(person.padreId));
    if (person.madreId) parents.push(String(person.madreId));

    relaciones.forEach((r) => {
      const tipo = (r.tipo || "").toLowerCase();
      if (
        (tipo.includes("padre") || tipo.includes("parent")) &&
        String(r.persona2Id) === String(personId)
      ) {
        parents.push(String(r.persona1Id));
      }
    });

    return parents;
  }

  function getChildren(personId) {
    const children = [];
    relaciones.forEach((r) => {
      const tipo = (r.tipo || "").toLowerCase();
      if (
        (tipo.includes("hijo") || tipo.includes("child")) &&
        String(r.persona1Id) === String(personId)
      ) {
        children.push(String(r.persona2Id));
      }
    });
    return children;
  }

  // Recursión para ancestros
  function findAncestors(personId, ancestorsSet) {
    const parents = getParents(personId);
    parents.forEach((parentId) => {
      if (!ancestorsSet.has(parentId)) {
        ancestorsSet.add(parentId);
        findAncestors(parentId, ancestorsSet);
      }
    });
  }

  // Recursión para descendientes
  function findDescendants(personId, descendantsSet) {
    const children = getChildren(personId);
    children.forEach((childId) => {
      if (!descendantsSet.has(childId)) {
        descendantsSet.add(childId);
        findDescendants(childId, descendantsSet);
      }
    });
  }

  const ancestorsSet = new Set();
  findAncestors(String(focalPersonId), ancestorsSet);

  const allDescendantsSet = new Set();
  ancestorsSet.forEach((ancestorId) => {
    findDescendants(ancestorId, allDescendantsSet);
  });

  findDescendants(String(focalPersonId), allDescendantsSet);

  ancestorsSet.forEach((id) => parientesIds.add(id));
  allDescendantsSet.forEach((id) => parientesIds.add(id));

  return Array.from(parientesIds);
}

// Cónyuges de parientes de sangre
function encontrarConyugesDeParientes(parientesIds, personas, relaciones) {
  const conyugesIds = new Set();
  const parientesSet = new Set(parientesIds.map((id) => String(id)));

  parientesIds.forEach((parienteId) => {
    const children = relaciones
      .filter((r) => {
        const tipo = (r.tipo || "").toLowerCase();
        return (
          (tipo.includes("hijo") || tipo.includes("child")) &&
          String(r.persona1Id) === String(parienteId)
        );
      })
      .map((r) => String(r.persona2Id));

    children.forEach((childId) => {
      const child = personas.find((p) => String(p.id) === childId);
      if (!child) return;

      if (child.padreId && !parientesSet.has(String(child.padreId))) {
        conyugesIds.add(String(child.padreId));
      }
      if (child.madreId && !parientesSet.has(String(child.madreId))) {
        conyugesIds.add(String(child.madreId));
      }

      relaciones.forEach((r) => {
        const tipo = (r.tipo || "").toLowerCase();
        if (
          (tipo.includes("padre") || tipo.includes("parent")) &&
          String(r.persona2Id) === childId &&
          String(r.persona1Id) !== String(parienteId) &&
          !parientesSet.has(String(r.persona1Id))
        ) {
          conyugesIds.add(String(r.persona1Id));
        }
      });
    });
  });

  return Array.from(conyugesIds);
}

function filtrarVistaFoco(focalPersonId, personas, relaciones) {
  if (!focalPersonId) {
    return { personas: [], relaciones: [] };
  }

  const parientesIds = encontrarParientesSanguineos(
    focalPersonId,
    personas,
    relaciones
  );

  const conyugesIds = encontrarConyugesDeParientes(
    parientesIds,
    personas,
    relaciones
  );

  const idsToInclude = new Set([
    ...parientesIds.map((id) => String(id)),
    ...conyugesIds.map((id) => String(id)),
  ]);

  const personasFiltradas = personas.filter((p) =>
    idsToInclude.has(String(p.id))
  );

  const relacionesFiltradas = relaciones.filter(
    (r) =>
      idsToInclude.has(String(r.persona1Id)) &&
      idsToInclude.has(String(r.persona2Id))
  );

  return { personas: personasFiltradas, relaciones: relacionesFiltradas };
}

function AutoRelayout({
  personasData,
  relacionesData,
  setNodes,
  setEdges,
  focalPerson,
  nodes,
}) {
  const rf = useReactFlow();
  const prevDataRef = useRef({ personasData, relacionesData });
  const nodesRef = useRef(nodes);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  const relayout = useCallback(() => {
    const filtered = focalPerson
      ? filtrarVistaFoco(focalPerson, personasData, relacionesData)
      : { personas: personasData, relaciones: relacionesData };

    const posiciones = generarPosiciones(
      filtered.personas,
      filtered.relaciones
    );

    // COLOR BORDE
    const nextNodes = filtered.personas.map((p) => {
      let borderColor = "#6b7280"; // gris por defecto

      if (
        p.gender?.toLowerCase() === "male" ||
        p.gender?.toLowerCase() === "hombre"
      ) {
        borderColor = "#3b82f6"; // azul
      } else if (
        p.gender?.toLowerCase() === "female" ||
        p.gender?.toLowerCase() === "mujer"
      ) {
        borderColor = "#ec4899"; // rosa
      }

      // Destacar persona foco
      const isFocal = String(p.id) === String(focalPerson);
      const focalStyle = isFocal
        ? {
            border: `4px solid #fbbf24`,
            boxShadow:
              "0 0 20px rgba(251, 191, 36, 0.6), 0 4px 12px rgba(0, 0, 0, 0.15)",
          }
        : {};

      const fullName = `${p.first_name ?? p.firstName ?? p.nombre ?? ""} ${
        p.last_name ?? p.lastName ?? p.apellido ?? ""
      }`.trim();
      const birthDate = p.birth_date ? p.birth_date : null;

      return {
        id: String(p.id),
        type: "personNode",
        data: {
          label: fullName,
          birthDate: birthDate,
          gender: p.gender?.toLowerCase() || "unknown",
          isFocal: isFocal,
        },
        position: posiciones[String(p.id)] ?? { x: 0, y: 0 },
      };
    });

    // COLOR ARISTAS
    const edgeColor = "#6b7280";
    const nextEdges = filtered.relaciones.map((r, index) => {
      return {
        id: `e${index}`,
        source: String(r.persona1Id),
        target: String(r.persona2Id),
        type: "smoothstep",
        animated: false,
        style: {
          stroke: edgeColor,
          strokeWidth: 2.5,
          opacity: 0.8,
        },
        markerEnd: {
          type: "arrowclosed",
          color: edgeColor,
        },
      };
    });

    setNodes(nextNodes);
    setEdges(nextEdges);

    requestAnimationFrame(() => rf.fitView({ padding: 0.15, duration: 300 }));
  }, [personasData, relacionesData, rf, setNodes, setEdges, focalPerson]);

  useEffect(() => {
    const prevData = prevDataRef.current;
    const dataChanged =
      prevData.personasData !== personasData ||
      prevData.relacionesData !== relacionesData;

    if (dataChanged) {
      prevDataRef.current = { personasData, relacionesData };
      relayout();
    }
  }, [relacionesData, personasData, relayout]);

  useEffect(() => {
    const prevData = prevDataRef.current;
    const dataChanged =
      prevData.personasData !== personasData ||
      prevData.relacionesData !== relacionesData;

    if (dataChanged) {
      prevDataRef.current = { personasData, relacionesData };
      relayout();
      return;
    }

    if (!focalPerson) {
      relayout();
      return;
    }

    const currentNodes = nodesRef.current;

    const filtered = focalPerson
      ? filtrarVistaFoco(focalPerson, personasData, relacionesData)
      : { personas: personasData, relaciones: relacionesData };

    const posiciones = generarPosiciones(
      filtered.personas,
      filtered.relaciones
    );

    const existingPositions = {};
    if (currentNodes && currentNodes.length > 0) {
      currentNodes.forEach((node) => {
        if (node.position) {
          existingPositions[String(node.id)] = {
            x: node.position.x,
            y: node.position.y,
          };
        }
      });
    }

    const currentNodeIds = new Set(
      currentNodes ? currentNodes.map((n) => String(n.id)) : []
    );
    const filteredNodeIds = new Set(filtered.personas.map((p) => String(p.id)));

    let overlapCount = 0;
    currentNodeIds.forEach((id) => {
      if (filteredNodeIds.has(id)) overlapCount++;
    });
    const overlapRatio =
      currentNodeIds.size > 0 ? overlapCount / currentNodeIds.size : 0;

    const nextNodes = filtered.personas.map((p) => {
      const id = String(p.id);
      let borderColor = "#6b7280";

      if (
        p.gender?.toLowerCase() === "male" ||
        p.gender?.toLowerCase() === "hombre"
      ) {
        borderColor = "#3b82f6";
      } else if (
        p.gender?.toLowerCase() === "female" ||
        p.gender?.toLowerCase() === "mujer"
      ) {
        borderColor = "#ec4899";
      }

      const isFocal = id === String(focalPerson);
      const focalStyle = isFocal
        ? {
            border: `4px solid #fbbf24`,
            boxShadow:
              "0 0 20px rgba(251, 191, 36, 0.6), 0 4px 12px rgba(0, 0, 0, 0.15)",
          }
        : {};

      let calculatedPosition = posiciones[String(id)];
      if (!calculatedPosition) {
        calculatedPosition = posiciones[id] || posiciones[p.id];
      }

      if (!calculatedPosition) {
        console.warn(`No calculated position found for person ${id}`, {
          availableKeys: Object.keys(posiciones).slice(0, 5),
          id,
          stringId: String(id),
        });
        calculatedPosition = { x: 0, y: 0 };
      }

      const position = { x: calculatedPosition.x, y: calculatedPosition.y };

      const existingNode = currentNodes?.find((n) => String(n.id) === id);

      const fullName = `${p.first_name ?? p.firstName ?? p.nombre ?? ""} ${
        p.last_name ?? p.lastName ?? p.apellido ?? ""
      }`.trim();
      const birthDate = p.birth_date ? p.birth_date : null;

      return {
        id,
        type: "personNode",
        data: {
          label: fullName,
          birthDate: birthDate,
          gender: p.gender?.toLowerCase() || "unknown",
          isFocal: isFocal,
        },
        position,
        ...(existingNode && {
          draggable: existingNode.draggable,
          selectable: existingNode.selectable,
        }),
      };
    });

    const edgeColor = "#6b7280";
    const nextEdges = filtered.relaciones.map((r, index) => {
      return {
        id: `e${index}`,
        source: String(r.persona1Id),
        target: String(r.persona2Id),
        type: "smoothstep",
        animated: false,
        style: {
          stroke: edgeColor,
          strokeWidth: 2.5,
          opacity: 0.8,
        },
        markerEnd: {
          type: "arrowclosed",
          color: edgeColor,
        },
      };
    });

    setNodes(nextNodes);
    setEdges(nextEdges);
  }, [focalPerson, personasData, relacionesData, setNodes, setEdges]);

  return null; // no renderizar
}

// --- componente principal ---
export default function TreeGraph({ treeId }) {
  // datos
  const [personasData, setPersonasData] = useState([]);
  const [relacionesData, setRelacionesData] = useState([]);

  // reactflow nodes/edges
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  // foco / sidebar / plus
  const [focalPerson, setFocalPerson] = useState(null);
  const [focusedPerson, setFocusedPerson] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [activePlus, setActivePlus] = useState(null);

  const [showCreatePersonModal, setShowCreatePersonModal] = useState(false);
  const [showEditPersonModal, setShowEditPersonModal] = useState(false);
  const [showMoreInfoPerson, setShowMorePersonInfo] = useState(false);

  const [showCreateRelationshipForm, setShowCreateRelationshipForm] =
    useState(false);
  const [createPersonValues, setCreatePersonValues] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    birthDate: "",
    gender: "",
    birthPlace: "",
    deathDate: "",
    deathPlace: "",
    isLiving: false,
    notes: "",
    residencePlace: "",
    academicLevel: "",
    occupation: "",
    maidenName: "",
  });
  const [relationToCreate, setRelationToCreate] = useState(null);

  const wrapperRef = useRef(null);

  // editar persona
  const [editingPersonValues, setEditingPersonValues] = useState({
    firstName: undefined,
    middleName: undefined,
    lastName: undefined,
    birthDate: undefined,
    gender: undefined,
    birthPlace: undefined,
    deathDate: undefined,
    deathPlace: undefined,
    isLiving: undefined,
    notes: undefined,
    residencePlace: undefined,
    academicLevel: undefined,
    maidenName: undefined,
  });
  const [showRelationEditor, setShowRelationEditor] = useState(false);
  const [selectedRelation, setSelectedRelation] = useState(null);

  const [showFloatingButton, setShowFloatingButton] = useState(true);
  const [sidebarOpenedFromCreateButton, setSidebarOpenedFromCreateButton] =
    useState(false);

  const personasMap = useMemo(
    () => Object.fromEntries(personasData.map((p) => [String(p.id), p])),
    [personasData]
  );

  // Filter data
  const { personas: personasFiltradas, relaciones: relacionesFiltradas } =
    useMemo(() => {
      if (!focalPerson) {
        return { personas: personasData, relaciones: relacionesData };
      }
      return filtrarVistaFoco(focalPerson, personasData, relacionesData);
    }, [focalPerson, personasData, relacionesData]);

  async function fetchTreePeople(id) {
    try {
      const dataPeople = await getTreePeople(id);
      const dataRelationship = await getTreeRelationships(id);
      console.log("personas", dataPeople);

      const relaciones = dataRelationship.map((r) => {
        let tipo = r.tipo?.toLowerCase().trim();
        if (tipo === "parent") tipo = "padre-hijo";
        return { ...r, tipo };
      });

      const data = { personas: dataPeople, relaciones };

      if (data && data.personas && data.relaciones) {
        setPersonasData(data.personas);
        setRelacionesData(data.relaciones);

        if (data.personas.length > 0) {
          setFocalPerson(null);
        }
      }
    } catch (err) {
      console.error("Error:", err);
    }
  }

  useEffect(() => {
    if (treeId) fetchTreePeople(treeId);
  }, [treeId]);

  // click en nodo -> cambiar focal person + abrir sidebar
  function handleNodeClick(event, node) {
    const id = String(node.id);
    setFocalPerson(id);
    setFocusedPerson(id);
    setShowSidebar(true);
    setSidebarOpenedFromCreateButton(false);
    setActivePlus(null);
    const p = personasMap[id];
    setEditingPersonValues({
      firstName: p?.firstName || undefined,
      middleName: p?.middleName || undefined,
      lastName: p?.lastName || undefined,
      birthDate: p?.birthDate || undefined,
      gender: p?.gender || undefined,
      birthPlace: p?.birthPlace || undefined,
      deathDate: p?.deathDate || undefined,
      deathPlace: p?.deathPlace || undefined,
      isLiving: p?.isLiving || false,
      notes: p?.notes || undefined,
      residencePlace: p?.residencePlace || undefined,
      academicLevel: p?.academicLevel || undefined,
      maidenName: p?.maidenName || undefined,
    });
  }

  function handleWrapperClick(e) {
    if (!wrapperRef.current) return;
    const wrapper = wrapperRef.current;
    if (!wrapper.contains(e.target)) {
      setShowSidebar(false);
      setFocusedPerson(null);
      setActivePlus(null);
    }
  }

  useEffect(() => {
    window.addEventListener("click", handleWrapperClick);
    return () => window.removeEventListener("click", handleWrapperClick);
  }, []);

  function togglePlusForNode(nodeId, e) {
    e.stopPropagation();
    if (activePlus === nodeId) setActivePlus(null);
    else setActivePlus(nodeId);
  }

  // abrir formulario creación persona
  function openCreatePersonModal(tipo, basePersonId) {
    setRelationToCreate({ tipo, basePersonId });
    setShowCreatePersonModal(true);
    setActivePlus(null);
  }

  async function agregarRelacionConExistente() {
    if (relationToCreate.relationshipType === "hijo") {
      await addRelationship([
        {
          personOneId: relationToCreate.basePersonId,
          personTwoId: relationToCreate.personId,
          relationshipType: relationToCreate.relationshipType,
        },
      ]);
      agregarRelacionLocal(
        relationToCreate.basePersonId,
        relationToCreate.personId,
        relationToCreate.relationshipType
      );
    } else if (relationToCreate.relationshipType === "padre") {
      await addRelationship([
        {
          personOneId: relationToCreate.personId,
          personTwoId: relationToCreate.basePersonId,
          relationshipType: relationToCreate.relationshipType,
        },
      ]);
      agregarRelacionLocal(
        relationToCreate.personId,
        relationToCreate.basePersonId,
        relationToCreate.relationshipType
      );
    }
  }

  async function agregarRelacionLocal(persona1Id, persona2Id, tipo) {
    const newRel = {
      tipo,
      persona1Id,
      persona2Id,
    };
    setRelacionesData((prev) => [...prev, newRel]);
    setEdges((prev) => [
      ...prev,
      {
        id: `e${relacionesData.length}`,
        source: persona1Id,
        target: persona2Id,
        type: "smoothstep",
        animated: false,
        style: {
          stroke: "#6b7280",
          strokeWidth: 2.5,
          opacity: 0.8,
        },
        markerEnd: {
          type: "arrowclosed",
          color: "#6b7280",
        },
      },
    ]);
  }

  // crear persona y vincular al árbol + relación
  const handleCreatePersonAndLink = async () => {
    try {
      const payload = {
        first_name: createPersonValues.firstName,
        middle_name: createPersonValues.middleName,
        last_name: createPersonValues.lastName,
        birth_date: createPersonValues.birthDate,
        gender: createPersonValues.gender,
        birth_place: createPersonValues.birthPlace,
        death_date: createPersonValues.deathDate,
        death_place: createPersonValues.deathPlace,
        is_living: createPersonValues.isLiving,
        notes: createPersonValues.notes,
        residence_place: createPersonValues.residencePlace,
        academic_level: createPersonValues.academicLevel,
        occupation: createPersonValues.occupation,
        maiden_name: createPersonValues.maidenName,
      };

      const personasCreadas = await createPeople([payload]);
      const personaCreada = personasCreadas[0];

      await addTreeMemberships([{ personId: personaCreada.id }], treeId);

      // Crear vínculo solo si hay uno que crear
      if (
        relationToCreate &&
        relationToCreate.tipo &&
        relationToCreate.basePersonId
      ) {
        const { tipo, basePersonId } = relationToCreate;

        if (tipo === "hijo") {
          await addRelationship([
            {
              personOneId: basePersonId,
              personTwoId: personaCreada.id,
              relationshipType: tipo,
            },
          ]);
        } else if (tipo === "padre") {
          await addRelationship([
            {
              personOneId: personaCreada.id,
              personTwoId: basePersonId,
              relationshipType: tipo,
            },
          ]);
        }

        // Crear relación localmente
        const newRel = {
          tipo,
          persona1Id: tipo === "hijo" ? basePersonId : personaCreada.id,
          persona2Id: tipo === "hijo" ? personaCreada.id : basePersonId,
        };
        setRelacionesData((prev) => [...prev, newRel]);
        const edgeColor = "#6b7280";
        setEdges((prev) => [
          ...prev,
          {
            id: `e${relacionesData.length}`,
            source: tipo === "hijo" ? basePersonId : personaCreada.id,
            target: tipo === "hijo" ? personaCreada.id : basePersonId,
            type: "smoothstep",
            animated: false,
            style: {
              stroke: edgeColor,
              strokeWidth: 2.5,
              opacity: 0.8,
            },
            markerEnd: {
              type: "arrowclosed",
              color: edgeColor,
            },
          },
        ]);
      }

      // Agregar persona localmente
      const nuevaPersona = {
        id: personaCreada.id,
        first_name: personaCreada.first_name,
        last_name: personaCreada.last_name,
        gender: personaCreada.gender,
        birth_date: personaCreada.birth_date,
        birth_place: personaCreada.birth_place,
        death_date: personaCreada.death_date,
        death_place: personaCreada.death_place,
        is_living: personaCreada.is_living,
        residence_place: personaCreada.residence_place,
        occupation: personaCreada.occupation,
        maiden_name: personaCreada.maiden_name,
        padreId: null,
        madreId: null,
      };

      setPersonasData((prev) => [...prev, nuevaPersona]);
      const fullName =
        `${nuevaPersona.first_name} ${nuevaPersona.last_name}`.trim();
      const birthDate = nuevaPersona.birth_date
        ? nuevaPersona.birth_date
        : null;

      setNodes((prev) => [
        ...prev,
        {
          id: String(personaCreada.id),
          type: "personNode",
          data: {
            label: fullName,
            birthDate: birthDate,
            gender: nuevaPersona.gender?.toLowerCase() || "unknown",
            isFocal: false,
          },
          position: { x: 0, y: 0 },
        },
      ]);

      // Limpiar formularios
      setShowCreatePersonModal(false);
      setCreatePersonValues({
        firstName: "",
        middleName: "",
        lastName: "",
        birthDate: "",
        gender: "",
        birthPlace: "",
        deathDate: "",
        deathPlace: "",
        isLiving: false,
        notes: "",
        residencePlace: "",
        academicLevel: "",
        occupation: "",
        maidenName: "",
      });
      setRelationToCreate(null);
    } catch (err) {
      console.error("Error creating person:", err);
      alert("No se pudo crear la persona.");
    }
  };

  // eliminar persona localmente (y relaciones asociadas)
  function eliminarPersonaLocal(personId) {
    setPersonasData((prev) =>
      prev.filter((p) => String(p.id) !== String(personId))
    );
    setRelacionesData((prev) =>
      prev.filter(
        (r) =>
          !(
            String(r.persona1Id) === String(personId) ||
            String(r.persona2Id) === String(personId)
          )
      )
    );
    setNodes((prev) => prev.filter((n) => String(n.id) !== String(personId)));
    setEdges((prev) =>
      prev.filter(
        (e) => e.source !== String(personId) && e.target !== String(personId)
      )
    );

    if (focusedPerson === String(personId)) {
      setShowSidebar(false);
      setFocusedPerson(null);
    }

    // Actualizar foco si es necesario
    if (focalPerson === String(personId)) {
      const remaining = personasData.filter(
        (p) => String(p.id) !== String(personId)
      );
      if (remaining.length > 0) {
        setFocalPerson(String(remaining[0].id));
      } else {
        setFocalPerson(null);
      }
    }
  }

  function deletePeopleAndFromTree(treeId, personId) {
    deletePeopleFromTree([personId], treeId)
      .then()
      .catch((err) => {
        console.error("Error:", err);
        alert("No se pudo borrar la persona del árbol.");
      });

    deletePeople([personId])
      .then(() => {
        eliminarPersonaLocal(personId);
      })
      .catch((err) => {
        console.error("Error:", err);
        alert("No se pudo borrar la persona.");
      });
  }

  // eliminar relación localmente
  async function eliminarRelacionLocal(rel) {
    console.log("rel", rel);
    await deleteRelationship(rel);

    setRelacionesData((prev) =>
      prev.filter(
        (r) =>
          !(
            String(r.persona1Id) === String(rel.persona1Id) &&
            String(r.persona2Id) === String(rel.persona2Id) &&
            r.tipo === rel.tipo
          )
      )
    );
    setEdges((prev) =>
      prev.filter(
        (r) =>
          !(
            String(r.source) === String(rel.persona1Id) &&
            String(r.target) === String(rel.persona2Id)
          )
      )
    );
  }

  function guardarEdicionPersona() {
    if (!focusedPerson) return;

    const payload = {
      id: String(focusedPerson),
      first_name: editingPersonValues.firstName,
      middle_name: editingPersonValues.middleName,
      last_name: editingPersonValues.lastName,
      birth_date: editingPersonValues.birthDate,
      gender: editingPersonValues.gender,
      birth_place: editingPersonValues.birthPlace,
      death_date: editingPersonValues.deathDate,
      death_place: editingPersonValues.deathPlace,
      is_living: editingPersonValues.isLiving,
      notes: editingPersonValues.notes,
      residence_place: editingPersonValues.residencePlace,
      academic_level: editingPersonValues.academicLevel,
      occupation: editingPersonValues.occupation,
      maiden_name: editingPersonValues.maidenName,
    };

    // borrar campos cuyo valor sea null
    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) delete payload[key];
    });

    // Persistir cambios
    modifyPerson(payload)
      .then((updatedPerson) => {
        console.log(updatedPerson);
        const personToUse = updatedPerson || {
          id: String(focusedPerson),
          ...payload,
        };

        setPersonasData((prev) =>
          prev.map((p) =>
            String(p.id) === String(focusedPerson)
              ? { ...p, ...personToUse }
              : p
          )
        );

        // actualizar label
        const fullName =
          `${personToUse.first_name} ${personToUse.last_name}`.trim();
        const birthDate = personToUse.birth_date
          ? personToUse.birth_date
          : null;

        setNodes((prev) =>
          prev.map((n) =>
            String(n.id) === String(focusedPerson)
              ? {
                  ...n,
                  data: {
                    ...n.data,
                    label: fullName,
                    birthDate: birthDate,
                    gender:
                      personToUse.gender?.toLowerCase() ||
                      n.data?.gender ||
                      "unknown",
                  },
                }
              : n
          )
        );

        setShowEditPersonModal(false);
      })
      .catch((err) => {
        console.error("Error:", err);
        alert("No se pudo guardar la persona.");
      });
  }

  // Cambio de foco
  function handleClickInSidebarPerson(targetId) {
    setFocusedPerson(String(targetId));
    const p = personasMap[String(targetId)];
    setEditingPersonValues({
      firstName: p?.firstName || undefined,
      middleName: p?.middleName || undefined,
      lastName: p?.lastName || undefined,
      birthDate: p?.birthDate || undefined,
      gender: p?.gender || undefined,
      birthPlace: p?.birthPlace || undefined,
      deathDate: p?.deathDate || undefined,
      deathPlace: p?.deathPlace || undefined,
      isLiving: p?.isLiving || false,
      notes: p?.notes || undefined,
      residencePlace: p?.residencePlace || undefined,
      academicLevel: p?.academicLevel || undefined,
      occupation: p?.occupation || undefined,
      maidenName: p?.maidenName || undefined,
    });
  }

  // --- renderizado ---
  return (
    <ReactFlowProvider>
      <AutoRelayout
        personasData={personasData}
        relacionesData={relacionesData}
        setNodes={setNodes}
        setEdges={setEdges}
        focalPerson={focalPerson}
        nodes={nodes}
      />

      <div
        className="h-full w-full relative"
        ref={wrapperRef}
        style={{ height: "100vh" }}
      >
        {nodes.length === 0 && (
          <input
            type="file"
            accept=".ged"
            onChange={(e) => {
              const file = e.target.files[0];
              if (!file) return;
              if (nodes.length > 0) {
                alert(
                  "Ya hay personas cargadas. Limpia antes de cargar otro GEDCOM."
                );
                return;
              }
              leerGedcom(file, (personas, relaciones) => {
                setPersonasData(personas);
                setRelacionesData(relaciones);

                if (personas.length > 0) {
                  // Árbol completo
                  setFocalPerson(null);
                }
              });
            }}
          />
        )}

        {/* ReactFlow */}
        <div
          className="reactflow-wrapper"
          style={{ width: "100vw", height: "100vh", position: "relative" }}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodeClick={handleNodeClick}
            onNodesChange={(changes) =>
              setNodes((nds) => applyNodeChanges(changes, nds))
            }
            fitView={false}
            nodesDraggable={true}
            nodesConnectable={false}
            elementsSelectable={true}
            style={{ width: "100%", height: "100%" }}
            defaultEdgeOptions={{
              type: "smoothstep",
              animated: false,
            }}
          >
            <Background
              variant="dots"
              gap={20}
              size={1.5}
              color="#d1d5db"
              style={{ backgroundColor: "#e5e7eb" }}
            />

            {/* Controles */}
            <Controls
              style={{
                top: 50,
                right: 10,
                left: "auto",
                bottom: "auto",
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              }}
            />
          </ReactFlow>

          {/* Botón para volver a ver el árbol completo */}
          {focalPerson && (
            <button
              onClick={() => {
                setFocalPerson(null);
                setFocusedPerson(null);
                setShowSidebar(false);
              }}
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                padding: "10px 16px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#3b82f6",
                color: "white",
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                zIndex: 10,
              }}
              title="Ver árbol completo"
            >
              <i className="fa-solid fa-sitemap"></i>
              Ver árbol completo
            </button>
          )}

          {/* Botón para crear persona */}
          {showFloatingButton && (
            <button
              onClick={() => {
                setShowSidebar(true); // abrir Sidebar
                setFocusedPerson(null); // nadie en foco
                setShowCreatePersonModal(true); // abrir form de creación
                setSidebarOpenedFromCreateButton(true);
                setTimeout(() => setShowFloatingButton(false), 0);
              }}
              style={{
                position: "absolute",
                bottom: 200,
                right: 20,
                width: 50,
                height: 50,
                borderRadius: "50%",
                border: "none",
                backgroundColor: "#28a745",
                color: "white",
                fontSize: 24,
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Agregar persona"
            >
              <i className="fa-solid fa-plus"></i>
            </button>
          )}
        </div>

        {focusedPerson && (
          <div
            style={{ position: "absolute", left: 10, bottom: 10, zIndex: 30 }}
          >
            <button
              onClick={() => {
                setRelationToCreate(null);
                setShowCreatePersonModal(true);
              }}
            >
              Crear persona nueva
            </button>
          </div>
        )}

        {/* Sidebar*/}
        {showSidebar && (
          <Sidebar
            persona={focusedPerson ? personasMap[focusedPerson] : null}
            relaciones={
              focusedPerson
                ? relacionesData.filter(
                    (r) =>
                      r.persona1Id === focusedPerson ||
                      r.persona2Id === focusedPerson
                  )
                : []
            }
            onClose={() => {
              setShowSidebar(false);
              setFocusedPerson(null);
              setShowCreatePersonModal(false);
              setShowEditPersonModal(false);
              setShowMorePersonInfo(false);
              setShowFloatingButton(true);
              setCreatePersonValues({
                firstName: "",
                middleName: "",
                lastName: "",
                birthDate: "",
                gender: "",
                birthPlace: "",
                deathDate: "",
                deathPlace: "",
                isLiving: false,
                notes: "",
                residencePlace: "",
                academicLevel: "",
                occupation: "",
                maidenName: "",
              });
              setEditingPersonValues({
                firstName: undefined,
                middleName: undefined,
                lastName: undefined,
                birthDate: undefined,
                gender: undefined,
                birthPlace: undefined,
                deathDate: undefined,
                deathPlace: undefined,
                isLiving: undefined,
                notes: undefined,
                residencePlace: undefined,
                academicLevel: undefined,
                maidenName: undefined,
              });
            }}
            onMoreInfo={() => {
              setShowMorePersonInfo(true);
              setEditingPersonValues({
                firstName: personasMap[focusedPerson]?.first_name,
                middleName: personasMap[focusedPerson]?.middle_name,
                lastName: personasMap[focusedPerson]?.last_name,
                birthDate: personasMap[focusedPerson]?.birth_date,
                gender: personasMap[focusedPerson]?.gender,
                birthPlace: personasMap[focusedPerson]?.birth_place,
                deathDate: personasMap[focusedPerson]?.death_date,
                deathPlace: personasMap[focusedPerson]?.death_place,
                isLiving: personasMap[focusedPerson]?.is_living,
                notes: personasMap[focusedPerson]?.notes,
                residencePlace: personasMap[focusedPerson]?.residence_place,
                academicLevel: personasMap[focusedPerson]?.academic_level,
                occupation: personasMap[focusedPerson]?.occupation,
                maidenName: personasMap[focusedPerson]?.maiden_name,
              });
            }}
            onDeletePeople={() => {
              deletePeopleAndFromTree(treeId, String(focusedPerson));
            }}
            onEditPerson={() => {
              setShowEditPersonModal(true);
              setEditingPersonValues({
                firstName: personasMap[focusedPerson]?.first_name,
                middleName: personasMap[focusedPerson]?.middle_name,
                lastName: personasMap[focusedPerson]?.last_name,
                birthDate: personasMap[focusedPerson]?.birth_date,
                gender: personasMap[focusedPerson]?.gender,
                birthPlace: personasMap[focusedPerson]?.birth_place,
                deathDate: personasMap[focusedPerson]?.death_date,
                deathPlace: personasMap[focusedPerson]?.death_place,
                isLiving: personasMap[focusedPerson]?.is_living,
                notes: personasMap[focusedPerson]?.notes,
                residencePlace: personasMap[focusedPerson]?.residence_place,
                academicLevel: personasMap[focusedPerson]?.academic_level,
                occupation: personasMap[focusedPerson]?.occupation,
                maidenName: personasMap[focusedPerson]?.maiden_name,
              });
            }}
            onEliminarRelacion={eliminarRelacionLocal}
            onEditarRelacion={(r) => {
              setSelectedRelation(r);
              setShowRelationEditor(true);
            }}
            onAgregarRelacion={(id) =>
              togglePlusForNode(id, { stopPropagation: () => {} })
            }
            onAgregarRelacionConExistente={(basePersonId) => {
              setShowCreateRelationshipForm(true);
              setRelationToCreate({ basePersonId });
              setShowSidebar(false);
            }}
            onClickPerson={handleClickInSidebarPerson}
            activePlus={activePlus}
            openCreatePersonModal={openCreatePersonModal}
            personas={personasData}
          >
            {(showCreatePersonModal ||
              showEditPersonModal ||
              showMoreInfoPerson) && (
              <>
                {showCreatePersonModal && (
                  <FormCreatePerson
                    values={createPersonValues}
                    setValues={setCreatePersonValues}
                    onSubmit={async () => {
                      await handleCreatePersonAndLink();
                      setShowCreatePersonModal(false);
                      if (sidebarOpenedFromCreateButton) {
                        setShowSidebar(false);
                        setShowFloatingButton(true);
                      }
                    }}
                    onCancel={() => {
                      setShowCreatePersonModal(false);
                      if (sidebarOpenedFromCreateButton) {
                        setShowSidebar(false);
                        setShowFloatingButton(true);
                      }
                      setCreatePersonValues({
                        firstName: "",
                        middleName: "",
                        lastName: "",
                        birthDate: "",
                        gender: "",
                        birthPlace: "",
                        deathDate: "",
                        deathPlace: "",
                        isLiving: false,
                        notes: "",
                        residencePlace: "",
                        academicLevel: "",
                        occupation: "",
                        maidenName: "",
                      });
                    }}
                  />
                )}
                {showEditPersonModal && focusedPerson && (
                  <FormEditPerson
                    values={editingPersonValues}
                    setValues={setEditingPersonValues}
                    onSubmit={guardarEdicionPersona}
                    onCancel={() => {
                      setShowEditPersonModal(false);
                      setEditingPersonValues({
                        firstName: undefined,
                        middleName: undefined,
                        lastName: undefined,
                        birthDate: undefined,
                        gender: undefined,
                        birthPlace: undefined,
                        deathDate: undefined,
                        deathPlace: undefined,
                        isLiving: undefined,
                        notes: undefined,
                        residencePlace: undefined,
                        academicLevel: undefined,
                        maidenName: undefined,
                      });
                    }}
                  />
                )}
                {showMoreInfoPerson && focusedPerson && (
                  <PersonInfo
                    selectedPerson={editingPersonValues}
                    onClose={() => {
                      setShowMorePersonInfo(false);
                      setEditingPersonValues({
                        firstName: undefined,
                        middleName: undefined,
                        lastName: undefined,
                        birthDate: undefined,
                        gender: undefined,
                        birthPlace: undefined,
                        deathDate: undefined,
                        deathPlace: undefined,
                        isLiving: undefined,
                        notes: undefined,
                        residencePlace: undefined,
                        academicLevel: undefined,
                        maidenName: undefined,
                      });
                    }}
                  ></PersonInfo>
                )}
              </>
            )}
          </Sidebar>
        )}
        {showCreateRelationshipForm && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0, 0, 0, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                background: "white",
                borderRadius: 8,
                padding: 20,
                width: 400,
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              }}
            >
              <CreateRelationshipForm
                peopleList={personasData}
                values={relationToCreate}
                setValues={setRelationToCreate}
                onSubmit={() => {
                  console.log("relación creada:", relationToCreate);
                  agregarRelacionConExistente();
                  setShowCreateRelationshipForm(false);
                }}
                onCancel={() => setShowCreateRelationshipForm(false)}
              />
            </div>
          </div>
        )}
      </div>
    </ReactFlowProvider>
  );
}
