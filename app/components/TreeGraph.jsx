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
  MiniMap,
  Controls,
  Background,
  applyNodeChanges,
  useReactFlow,
  Handle,
  Position,
} from "@xyflow/react";

import { leerGedcom } from "../utils/gedcom";
import Modal from "../components/Modal";
import ModalSimple from "../components/ModalSimple.jsx";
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

// --- Custom Node Component ---
function PersonNode({ data, selected, id }) {
  const isFocal = data.isFocal || false;
  const gender = data.gender || "unknown";

  // Determine colors based on gender
  let borderColor = "#9ca3af"; // gray default

  if (gender === "male" || gender === "hombre") {
    borderColor = "#3b82f6"; // blue
  } else if (gender === "female" || gender === "mujer") {
    borderColor = "#ec4899"; // pink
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
  // --- Normalizar IDs y crear mapas ---
  const people = personas.map((p) => ({ ...p, id: String(p.id) }));
  const ids = people.map((p) => p.id);
  const peopleById = Object.fromEntries(people.map((p) => [p.id, p]));

  // Inicializar maps vacíos para TODOS los ids (evita undefined)
  const parentsOf = {};
  const childrenOf = {};
  ids.forEach((id) => {
    parentsOf[id] = [];
    childrenOf[id] = [];
  });

  // --- Extraer edges desde relaciones (parent -> child) ---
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

  // --- También considerar padreId / madreId que vengan en el objeto persona ---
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

  // --- Encontrar raíces iniciales (personas sin padre) ---
  const roots = ids.filter((id) => (parentsOf[id] || []).length === 0);
  if (roots.length === 0 && ids.length > 0) {
    // fallback: si hay ciclos o no hay padres, toma el primer id como raíz
    roots.push(ids[0]);
  }

  // --- Calcular niveles (generaciones) ---
  // Metodo iterativo: inicializo niveles de roots en 0 y propago hacia abajo.
  const niveles = {};
  ids.forEach((id) => (niveles[id] = undefined));
  roots.forEach((r) => (niveles[r] = 0));

  // además, si por datos hay personas con padres, se les asignará nivel = min(parentLevel)+1
  // iteramos hasta converger o hasta un tope
  const maxIter = ids.length + 5;
  let changed = true;
  let iter = 0;
  while (changed && iter < maxIter) {
    changed = false;
    iter++;

    // Para cada persona: si tiene padres y conocemos nivel de alguno, ajustamos el nivel del hijo
    ids.forEach((id) => {
      const pList = parentsOf[id] || [];
      if (pList.length === 0) {
        // si no tiene padres y no tiene nivel, lo ponemos 0 (raíz aislada)
        if (niveles[id] === undefined) {
          niveles[id] = 0;
          changed = true;
        }
      } else {
        // si algún padre tiene nivel, proponemos nivel hijo = min(parentLevels)+1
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

    // También, si un nodo tiene hijos con nivel conocido, asegurar que padre <= hijo-1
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

  // Si quedaron niveles negativos (puede pasar por empujes), trasladamos todo para que el mínimo sea 0
  const minNivel = Math.min(
    ...Object.values(niveles).map((v) => (v === undefined ? Infinity : v))
  );
  if (minNivel === Infinity) {
    // nadie definido -> todos al nivel 0
    ids.forEach((id) => (niveles[id] = 0));
  } else if (minNivel < 0) {
    const shift = -minNivel;
    ids.forEach((id) => {
      if (niveles[id] === undefined) niveles[id] = 0;
      else niveles[id] = niveles[id] + shift;
    });
  } else {
    // rellenar indefinidos a 0
    ids.forEach((id) => {
      if (niveles[id] === undefined) niveles[id] = 0;
    });
  }

  // --- Asegurar que todos los hermanos tengan el mismo nivel ---
  // Los hermanos comparten los mismos padres, por lo que deben estar en el mismo nivel
  // Agrupar por conjunto de padres para identificar hermanos
  const siblingGroups = new Map(); // Map<parentKey, Set<childIds>>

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

  // Para cada grupo de hermanos, asegurar que todos tengan el mismo nivel
  siblingGroups.forEach((siblingSet) => {
    if (siblingSet.size > 1) {
      const siblings = Array.from(siblingSet);
      const siblingLevels = siblings
        .map((s) => niveles[s])
        .filter((v) => v !== undefined);

      if (siblingLevels.length > 0) {
        // Usar el nivel mínimo de todos los hermanos para asegurar consistencia
        // Esto asegura que los hermanos estén en el mismo nivel vertical
        const commonLevel = Math.min(...siblingLevels);
        siblings.forEach((siblingId) => {
          niveles[siblingId] = commonLevel;
        });
      }
    }
  });

  // --- Detectar parejas (padres que comparten hijos) ---
  const couples = new Map(); // Map<parent1, parent2> para parejas
  const coupleGroups = new Set(); // Set de grupos de parejas (para tracking)

  // Para cada persona, si tiene 2 padres, esos padres son una pareja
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

  // --- Agrupar por nivel ---
  const grupos = {};
  ids.forEach((id) => {
    const lvl = niveles[id];
    if (!grupos[lvl]) grupos[lvl] = [];
    grupos[lvl].push(id);
  });

  // --- Dentro de cada nivel, ordenar para juntar hermanos ---
  // key de hermano = padres ordenados unidos, si no tiene padres, key = id (aislado)
  function keyPorFamilia(id) {
    const pList = (parentsOf[id] || []).slice().sort();
    if (pList.length === 0) return id;
    return pList.join("|");
  }

  // --- Ordenar cada nivel según el índice de los padres en el nivel superior ---
  Object.keys(grupos).forEach((lvKey) => {
    const lv = parseInt(lvKey, 10);
    const nodes = grupos[lv];

    // Si no hay nivel anterior, solo orden alfabético como fallback
    if (!grupos[lv - 1]) {
      nodes.sort((a, b) => a.localeCompare(b));
      return;
    }

    const padreIndex = {};
    const padresNivelArriba = grupos[lv - 1];

    padresNivelArriba.forEach((p, i) => {
      padreIndex[p] = i; // índice horizontal del padre en su nivel
    });

    nodes.sort((a, b) => {
      const pa = parentsOf[a] || [];
      const pb = parentsOf[b] || [];

      // promedio del índice de padres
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

      // tie-breaker para hijos de los mismos padres
      return a.localeCompare(b);
    });
  });

  // --- Asignar posiciones x,y por nivel y orden dentro del nivel ---
  const xSpacing = 220;
  const coupleSpacing = 220; // Espacio entre parejas (horizontal) - suficiente para evitar overlap
  const ySpacing = 220;
  const posiciones = {};

  Object.keys(grupos).forEach((lvKey) => {
    const lv = parseInt(lvKey, 10);
    const nodes = grupos[lv];

    // Reorganizar nodos para agrupar parejas juntas, preservando el orden relativo
    // Estrategia: empezar con el orden original y mover miembros de parejas para que estén juntos
    const orderedNodes = [...nodes]; // Copiar el array ordenado original
    const processedCouples = new Set();

    // Para cada pareja, mover el segundo miembro para que esté justo después del primero
    nodes.forEach((id, index) => {
      if (processedCouples.has(id)) return;

      if (couples.has(id)) {
        const partner = couples.get(id);
        const partnerIndex = orderedNodes.indexOf(partner);

        if (partnerIndex !== -1 && partnerIndex !== index + 1) {
          // La pareja no está junta, moverla
          const currentIndex = orderedNodes.indexOf(id);
          const partnerCurrentIndex = orderedNodes.indexOf(partner);

          // Remover el partner de su posición actual
          orderedNodes.splice(partnerCurrentIndex, 1);

          // Insertar el partner justo después del primer miembro
          const insertIndex =
            currentIndex < partnerCurrentIndex
              ? currentIndex + 1
              : currentIndex + 1;
          orderedNodes.splice(insertIndex, 0, partner);

          processedCouples.add(id);
          processedCouples.add(partner);
        } else if (partnerIndex === index + 1) {
          // Ya están juntos
          processedCouples.add(id);
          processedCouples.add(partner);
        }
      }
    });

    // Calcular posiciones considerando parejas
    let currentX = 0;
    const positionsForLevel = {};
    let i = 0;

    while (i < orderedNodes.length) {
      const id = orderedNodes[i];
      const nextId = orderedNodes[i + 1];

      // Verificar si el siguiente nodo es la pareja de este
      const isCouple = couples.has(id) && couples.get(id) === nextId;

      if (isCouple && nextId) {
        // Es una pareja: posicionar ambos horizontalmente juntos
        positionsForLevel[id] = currentX;
        positionsForLevel[nextId] = currentX + coupleSpacing;
        currentX += coupleSpacing + xSpacing; // Espacio entre pareja + espacio después
        i += 2; // Saltar ambos nodos
      } else {
        // No es pareja o no tiene pareja en este nivel
        positionsForLevel[id] = currentX;
        currentX += xSpacing;
        i += 1;
      }
    }

    // Centrar el grupo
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

// Find all blood relatives (ancestors + descendants + siblings + cousins, etc.) of a focal person
// Blood relatives = anyone who shares a common ancestor
function encontrarParientesSanguineos(focalPersonId, personas, relaciones) {
  const parientesIds = new Set([String(focalPersonId)]);
  const personasById = Object.fromEntries(
    personas.map((p) => [String(p.id), p])
  );

  // Helper to get parents of a person
  function getParents(personId) {
    const parents = [];
    const person = personasById[String(personId)];
    if (!person) return parents;

    // Check padreId/madreId fields
    if (person.padreId) parents.push(String(person.padreId));
    if (person.madreId) parents.push(String(person.madreId));

    // Check relationships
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

  // Helper to get children of a person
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

  // Recursively find all ancestors
  function findAncestors(personId, ancestorsSet) {
    const parents = getParents(personId);
    parents.forEach((parentId) => {
      if (!ancestorsSet.has(parentId)) {
        ancestorsSet.add(parentId);
        findAncestors(parentId, ancestorsSet);
      }
    });
  }

  // Recursively find all descendants of a person
  function findDescendants(personId, descendantsSet) {
    const children = getChildren(personId);
    children.forEach((childId) => {
      if (!descendantsSet.has(childId)) {
        descendantsSet.add(childId);
        findDescendants(childId, descendantsSet);
      }
    });
  }

  // Step 1: Find all ancestors of the focal person
  const ancestorsSet = new Set();
  findAncestors(String(focalPersonId), ancestorsSet);

  // Step 2: Find all descendants of those ancestors
  // This includes: siblings, cousins, aunts/uncles, nieces/nephews, etc.
  const allDescendantsSet = new Set();
  ancestorsSet.forEach((ancestorId) => {
    findDescendants(ancestorId, allDescendantsSet);
  });

  // Step 3: Also include direct descendants of the focal person
  findDescendants(String(focalPersonId), allDescendantsSet);

  // Combine: focal person + all ancestors + all descendants of ancestors
  ancestorsSet.forEach((id) => parientesIds.add(id));
  allDescendantsSet.forEach((id) => parientesIds.add(id));

  return Array.from(parientesIds);
}

// Find spouses of blood relatives
function encontrarConyugesDeParientes(parientesIds, personas, relaciones) {
  const conyugesIds = new Set();
  const parientesSet = new Set(parientesIds.map((id) => String(id)));

  // For each blood relative, find their spouses
  parientesIds.forEach((parienteId) => {
    // Find children of this blood relative
    const children = relaciones
      .filter((r) => {
        const tipo = (r.tipo || "").toLowerCase();
        return (
          (tipo.includes("hijo") || tipo.includes("child")) &&
          String(r.persona1Id) === String(parienteId)
        );
      })
      .map((r) => String(r.persona2Id));

    // For each child, find the other parent (spouse of the blood relative)
    children.forEach((childId) => {
      const child = personas.find((p) => String(p.id) === childId);
      if (!child) return;

      // Check padreId/madreId
      if (child.padreId && !parientesSet.has(String(child.padreId))) {
        conyugesIds.add(String(child.padreId));
      }
      if (child.madreId && !parientesSet.has(String(child.madreId))) {
        conyugesIds.add(String(child.madreId));
      }

      // Check relationships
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

// Filter personas and relaciones to only include focal person, blood relatives, and their spouses
function filtrarVistaFoco(focalPersonId, personas, relaciones) {
  if (!focalPersonId) {
    return { personas: [], relaciones: [] };
  }

  // Find blood relatives
  const parientesIds = encontrarParientesSanguineos(
    focalPersonId,
    personas,
    relaciones
  );

  // Find spouses of blood relatives
  const conyugesIds = encontrarConyugesDeParientes(
    parientesIds,
    personas,
    relaciones
  );

  // Combine all IDs to include
  const idsToInclude = new Set([
    ...parientesIds.map((id) => String(id)),
    ...conyugesIds.map((id) => String(id)),
  ]);

  // Filter personas
  const personasFiltradas = personas.filter((p) =>
    idsToInclude.has(String(p.id))
  );

  // Filter relaciones - only include relationships where both people are in the filtered set
  const relacionesFiltradas = relaciones.filter(
    (r) =>
      idsToInclude.has(String(r.persona1Id)) &&
      idsToInclude.has(String(r.persona2Id))
  );

  return { personas: personasFiltradas, relaciones: relacionesFiltradas };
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
      (r) => r.tipo?.includes("hijo") && String(r.persona1Id) === String(focoId)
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
    data: {
      label: `${foco.first_name} ${foco.last_name} ${
        p.birth_date ? ` (${p.birth_date})` : ""
      }`,
    },
    position: { x: 300, y: 300 },
  });

  // Padres arriba
  padres.forEach((p, i) => {
    nodes.push({
      id: p.id,
      data: {
        label: `${p.first_name} ${p.last_name} ${
          p.birth_date ? ` (${p.birth_date})` : ""
        }`,
      },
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
      data: {
        label: `${h.first_name} ${h.last_name} ${
          p.birth_date ? ` (${p.birth_date})` : ""
        }`,
      },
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
    const offset = (i + 1) * 200;
    nodes.push({
      id: h.id,
      data: {
        label: `${h.first_name} ${h.last_name} ${
          p.birth_date ? ` (${p.birth_date})` : ""
        }`,
      },
      position: { x: 300 + offset, y: 300 },
    });

    if (h.padreId) {
      edges.push({
        id: `e${h.padreId}-${h.id}`,
        source: h.padreId,
        target: h.id,
        type: "straight",
      });
    }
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
    const offset = (i + 1) * 200;
    nodes.push({
      id: c.id,
      data: {
        label: `${c.first_name} ${c.last_name} ${
          p.birth_date ? ` (${p.birth_date})` : ""
        }`,
      },
      position: { x: 300 - offset, y: 300 },
    });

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

  sinRelaciones.forEach((p, i) => {
    nodes.push({
      id: p.id,
      data: {
        label: `${p.first_name} ${p.last_name} ${
          p.birth_date ? ` (${p.birth_date})` : ""
        }`,
      },
      position: { x: 50, y: 100 + i * 150 },
    });
  });

  return { nodes, edges };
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

  // Keep ref updated without causing re-renders
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  const relayout = useCallback(() => {
    // Filter data based on focal person
    const filtered = focalPerson
      ? filtrarVistaFoco(focalPerson, personasData, relacionesData)
      : { personas: personasData, relaciones: relacionesData };

    const posiciones = generarPosiciones(
      filtered.personas,
      filtered.relaciones
    );

    //COLOR BORDE
    const nextNodes = filtered.personas.map((p) => {
      let borderColor = "#6b7280"; // gris por defecto (sin género)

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

      // Highlight focal person
      const isFocal = String(p.id) === String(focalPerson);
      const focalStyle = isFocal
        ? {
            border: `4px solid #fbbf24`,
            boxShadow:
              "0 0 20px rgba(251, 191, 36, 0.6), 0 4px 12px rgba(0, 0, 0, 0.15)",
            // Removed transform: scale(1.05) as it can cause visual position shifts
            // The border and shadow are enough to highlight the focal node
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

    // Use neutral grey color for all edges
    const edgeColor = "#6b7280"; // neutral slate-500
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

  // Handle data changes - recalculate positions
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

  // Handle focal person changes - recalculate positions to respect relationships
  useEffect(() => {
    if (!focalPerson) return;

    // Check if data actually changed - if so, we need to recalculate positions
    const prevData = prevDataRef.current;
    const dataChanged =
      prevData.personasData !== personasData ||
      prevData.relacionesData !== relacionesData;

    // If data changed, we need to recalculate, so let relayout handle it
    if (dataChanged) {
      prevDataRef.current = { personasData, relacionesData };
      // Use relayout which will recalculate positions
      relayout();
      return;
    }

    // Get current nodes from ref to avoid dependency
    const currentNodes = nodesRef.current;

    // Filter data based on focal person
    const filtered = focalPerson
      ? filtrarVistaFoco(focalPerson, personasData, relacionesData)
      : { personas: personasData, relaciones: relacionesData };

    // Calculate new positions based on the filtered tree structure
    // This ensures the focal node is positioned correctly relative to its relationships
    // IMPORTANT: Always recalculate positions when focal person changes to ensure correct positioning
    const posiciones = generarPosiciones(
      filtered.personas,
      filtered.relaciones
    );

    // Debug: Log the focal person's calculated position
    const focalPosition = posiciones[String(focalPerson)];
    if (focalPosition) {
      console.log(
        `Focal person ${focalPerson} calculated position:`,
        focalPosition
      );
    }

    // Create a map of existing node positions for nodes that are still visible
    // We'll try to preserve positions for nodes that remain in the same filtered view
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

    // Check if the filtered set is similar to what we had before
    // If most nodes are the same, we can try to preserve some positions
    const currentNodeIds = new Set(
      currentNodes ? currentNodes.map((n) => String(n.id)) : []
    );
    const filteredNodeIds = new Set(filtered.personas.map((p) => String(p.id)));

    // Calculate overlap
    let overlapCount = 0;
    currentNodeIds.forEach((id) => {
      if (filteredNodeIds.has(id)) overlapCount++;
    });
    const overlapRatio =
      currentNodeIds.size > 0 ? overlapCount / currentNodeIds.size : 0;

    // Update nodes - use calculated positions to ensure correct tree structure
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
            // Removed transform: scale(1.05) as it can cause visual position shifts
            // The border and shadow are enough to highlight the focal node
          }
        : {};

      // Use calculated position to ensure correct tree structure
      // The focal node and all nodes should be positioned according to their relationships
      // Make sure we're using the correct ID format (string) - try both formats
      let calculatedPosition = posiciones[String(id)];
      if (!calculatedPosition) {
        // Try with the original ID format
        calculatedPosition = posiciones[id] || posiciones[p.id];
      }

      // If still no position found, it means this person wasn't in the calculation
      // This shouldn't happen, but fallback to a default
      if (!calculatedPosition) {
        console.warn(`No calculated position found for person ${id}`, {
          availableKeys: Object.keys(posiciones).slice(0, 5),
          id,
          stringId: String(id),
        });
        calculatedPosition = { x: 0, y: 0 };
      }

      // ALWAYS use the calculated position - never preserve old positions
      // This ensures each focal person is positioned correctly in their filtered tree
      const position = { x: calculatedPosition.x, y: calculatedPosition.y };

      // Also preserve other node properties if they exist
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
        position, // Use calculated position to respect relationships
        // Preserve other properties like draggable, etc.
        ...(existingNode && {
          draggable: existingNode.draggable,
          selectable: existingNode.selectable,
        }),
      };
    });

    // Filter edges - use neutral grey color for all edges
    const edgeColor = "#6b7280"; // neutral slate-500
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
  const [focalPerson, setFocalPerson] = useState(null); // id - the person around whom the view is centered
  const [focusedPerson, setFocusedPerson] = useState(null); // id - the person selected in sidebar
  const [showSidebar, setShowSidebar] = useState(false);
  const [activePlus, setActivePlus] = useState(null); // id del nodo que muestra mini-card

  // modales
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
  const [relationToCreate, setRelationToCreate] = useState(null); // { tipo, basePersonId }

  // refs para posicionar mini-card
  const wrapperRef = useRef(null);

  // editar persona en sidebar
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

  // map para lookup rápido
  const personasMap = useMemo(
    () => Object.fromEntries(personasData.map((p) => [String(p.id), p])),
    [personasData]
  );

  // Filter data based on focal person
  const { personas: personasFiltradas, relaciones: relacionesFiltradas } =
    useMemo(() => {
      if (!focalPerson) {
        return { personas: personasData, relaciones: relacionesData };
      }
      return filtrarVistaFoco(focalPerson, personasData, relacionesData);
    }, [focalPerson, personasData, relacionesData]);

  // --- cargar datos iniciales ---
  async function fetchTreePeople(id) {
    try {
      const dataPeople = await getTreePeople(id);
      const dataRelationship = await getTreeRelationships(id);
      console.log("personas", dataPeople);

      const relaciones = dataRelationship.map((r) => {
        let tipo = r.tipo?.toLowerCase().trim();
        if (tipo === "parent") tipo = "padre-hijo"; // normaliza si hace falta
        return { ...r, tipo };
      });

      const data = { personas: dataPeople, relaciones };

      if (data && data.personas && data.relaciones) {
        setPersonasData(data.personas);
        setRelacionesData(data.relaciones);

        // Set initial focal person to first person if not set
        if (data.personas.length > 0) {
          const initialFocal = String(data.personas[0].id);
          setFocalPerson(initialFocal);

          // Filter data based on initial focal person
          const filtered = filtrarVistaFoco(
            initialFocal,
            data.personas,
            data.relaciones
          );

          // crear nodes y edges
          const posiciones = generarPosiciones(
            filtered.personas,
            filtered.relaciones
          );

          const newNodes = filtered.personas.map((p) => {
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

            // Highlight focal person
            const isFocal = String(p.id) === initialFocal;
            const focalStyle = isFocal
              ? {
                  border: `4px solid #fbbf24`,
                  boxShadow: "0 0 10px rgba(251, 191, 36, 0.5)",
                }
              : {};

            const fullName = `${p.first_name} ${p.last_name}`.trim();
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
              position: posiciones[p.id] || {
                x: Math.random() * 600,
                y: Math.random() * 400,
              },
            };
          });

          // Use neutral grey color for all edges
          const edgeColor = "#6b7280"; // neutral slate-500
          const newEdges = filtered.relaciones.map((r, index) => {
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

          setNodes(newNodes);
          setEdges(newEdges);
        }
      }
    } catch (err) {
      console.error("Error fetching tree data:", err);
    }
  }

  useEffect(() => {
    if (treeId) fetchTreePeople(treeId);
  }, [treeId]);

  // click en nodo -> cambiar focal person + abrir sidebar
  function handleNodeClick(event, node) {
    const id = String(node.id);
    // Change focal person to the clicked node
    setFocalPerson(id);
    setFocusedPerson(id);
    setShowSidebar(true);
    setSidebarOpenedFromCreateButton(false);
    setActivePlus(null); // cerrar mini-card si estaba abierto
    // actualizar editing values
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

  // click fuera (wrapper) cierra sidebar y mini-card
  function handleWrapperClick(e) {
    // evitar cerrar si clicueo dentro mini-card o sidebar (propagación)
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

  // toggle mini-card bajo nodo
  function togglePlusForNode(nodeId, e) {
    e.stopPropagation();
    if (activePlus === nodeId) setActivePlus(null);
    else setActivePlus(nodeId);
  }

  // abrir formulario para crear persona (desde mini-card)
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

      console.log("persona", payload);

      const personasCreadas = await createPeople([payload]);
      const personaCreada = personasCreadas[0];

      // Agregar al árbol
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
        const edgeColor = "#6b7280"; // neutral grey for all edges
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

      // Limpiar formularios y estado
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

    // If deleted person was the focal person, set a new focal person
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
        console.error("Error deleting person from tree:", err);
        alert("No se pudo borrar la persona del árbol.");
      });

    deletePeople([personId])
      .then(() => {
        eliminarPersonaLocal(personId);
      })
      .catch((err) => {
        console.error("Error deleting person:", err);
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

  // guardar edición persona (sidebar)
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

    // borrar campos cuyo valor sea exactamente null
    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) delete payload[key];
    });

    // Llamado a la función que se encargará de persistir en la base de datos.
    // Implementa `updatePerson(personId, payload)` en tus services.
    modifyPerson(payload)
      .then((updatedPerson) => {
        console.log(updatedPerson);
        const personToUse = updatedPerson || {
          id: String(focusedPerson),
          ...payload,
        };

        // actualizar estado local con la respuesta del servidor (o con el payload si no devuelve)
        setPersonasData((prev) =>
          prev.map((p) =>
            String(p.id) === String(focusedPerson)
              ? { ...p, ...personToUse }
              : p
          )
        );

        // actualizar nodo label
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
        console.error("Error updating person:", err);
        alert("No se pudo guardar la persona.");
      });
  }

  // cuando clickeás otra persona en modo foco, cambia el foco
  function handleClickInSidebarPerson(targetId) {
    setFocusedPerson(String(targetId));
    // actualizar editing values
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
        {/* Input file solo si no hay nodos (igual que antes) */}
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

                // Set initial focal person to first person
                if (personas.length > 0) {
                  const initialFocal = String(personas[0].id);
                  setFocalPerson(initialFocal);

                  // Filter data based on initial focal person
                  const filtered = filtrarVistaFoco(
                    initialFocal,
                    personas,
                    relaciones
                  );

                  const posiciones = generarPosiciones(
                    filtered.personas,
                    filtered.relaciones
                  );

                  const newNodes = filtered.personas.map((p) => {
                    let borderColor = "#6b7280";
                    const g = (p.gender || "").toLowerCase();

                    if (g === "male" || g === "hombre") borderColor = "#3b82f6";
                    else if (g === "female" || g === "mujer")
                      borderColor = "#ec4899";

                    // Highlight focal person
                    const isFocal = String(p.id) === initialFocal;
                    const focalStyle = isFocal
                      ? {
                          border: `4px solid #fbbf24`,
                          boxShadow: "0 0 10px rgba(251, 191, 36, 0.5)",
                        }
                      : {};

                    const fullName = `${p.nombre} ${p.apellido}`.trim();
                    const birthDate = p.birth_date ? p.birth_date : null;

                    return {
                      id: String(p.id),
                      type: "personNode",
                      data: {
                        label: fullName,
                        birthDate: birthDate,
                        gender: g || "unknown",
                        isFocal: isFocal,
                      },
                      position: posiciones[p.id] || { x: 0, y: 0 },
                    };
                  });

                  // Use neutral grey color for all edges
                  const edgeColor = "#6b7280"; // neutral slate-500
                  const newEdges = filtered.relaciones.map((r, index) => {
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
                  setNodes(newNodes);
                  setEdges(newEdges);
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
            {/* Custom Background */}
            <Background
              variant="dots"
              gap={20}
              size={1.5}
              color="#d1d5db"
              style={{ backgroundColor: "#e5e7eb" }}
            />

            {/* Controls */}
            <Controls
              style={{
                top: 10,
                right: 10,
                left: "auto",
                bottom: "auto",
                background: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
              }}
            />

            {/* MiniMap */}
            <MiniMap
              style={{
                backgroundColor: "#f9fafb",
                border: "1px solid #e5e7eb",
              }}
              nodeColor={(node) => {
                if (node.data?.isFocal) return "#fbbf24";
                const gender = node.data?.gender || "unknown";
                if (gender === "male" || gender === "hombre") return "#3b82f6";
                if (gender === "female" || gender === "mujer") return "#ec4899";
                return "#9ca3af";
              }}
              maskColor="rgba(0, 0, 0, 0.1)"
            />
          </ReactFlow>

          {/* Botón flotante para crear persona */}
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
                bottom: 150,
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

        {/* + pequeño que aparece (render virtual) - en realidad lo activamos por click derecho sobre nodo */}
        {/* Para simplicidad, renderizamos un overlay "plus" cerca del nodo seleccionado en nodes */}
        {focusedPerson && (
          <div
            style={{ position: "absolute", left: 10, bottom: 10, zIndex: 30 }}
          >
            {/* botón para abrir crear persona global (está oculto en la UI anterior, ahora disponible aquí) */}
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

        {/* Sidebar (se abre/cierra) */}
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
              console.log("actual", personasMap[focusedPerson]);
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
              background: "rgba(0, 0, 0, 0.5)", // fondo semitransparente
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999, // muy por encima del árbol y la sidebar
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
