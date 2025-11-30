// components/TreeGraphReadOnly.jsx
"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  ReactFlowProvider,
  ReactFlow,
  Controls,
  Background,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "../styles/TreeGraph.css";
import { getTreePeople } from "../services/get-trees";
import { getTreeRelationships } from "../services/get-relationships";

function PersonNode({ data, selected }) {
  const isFocal = data.isFocal || false;
  const isRoot = data.isTreeRoot || false;
  const gender = data.gender || "unknown";

  let borderColor = "#9ca3af";
  if (gender === "male" || gender === "hombre") borderColor = "#3b82f6";
  else if (gender === "female" || gender === "mujer") borderColor = "#ec4899";

  return (
    <div
      className={`person-node ${isFocal ? "focal-node" : ""} ${
        selected ? "selected-node" : ""
      }`}
      style={{
        background: isRoot
          ? "linear-gradient(135deg, rgba(34,197,94,0.25), rgba(34,197,94,0.15))"
          : `linear-gradient(135deg, ${
              gender === "male" || gender === "hombre"
                ? "rgba(59,130,246,0.06)"
                : gender === "female" || gender === "mujer"
                ? "rgba(236,72,153,0.06)"
                : "rgba(156,163,175,0.06)"
            }, rgba(255,255,255,0.02))`,
        border: isRoot
          ? "3px solid #22c55e"
          : isFocal
          ? "3px solid #fbbf24"
          : `2px solid ${borderColor}`,
        borderRadius: 12,
        padding: "10px 14px",
        minWidth: 120,
        textAlign: "center",
        cursor: "default",
      }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <div style={{ fontWeight: isFocal ? 600 : 500 }}>{data.label}</div>
      {data.birthDate && (
        <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>
          {data.birthDate}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
}

const nodeTypes = { personNode: PersonNode };

function generarPosiciones(personas = [], relaciones = []) {
  const people = personas.map((p) => ({ ...p, id: String(p.id) }));
  const ids = people.map((p) => p.id);

  const parentsOf = {};
  const childrenOf = {};
  ids.forEach((id) => {
    parentsOf[id] = [];
    childrenOf[id] = [];
  });

  relaciones.forEach((r) => {
    const tipo = (r.tipo || "").toLowerCase();
    if (
      tipo.includes("hijo") ||
      tipo.includes("parent") ||
      tipo.includes("padre")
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

  let roots = ids.filter((id) => (parentsOf[id] || []).length === 0);
  if (roots.length === 0 && ids.length > 0) roots = [ids[0]];

  const niveles = {};
  ids.forEach((id) => (niveles[id] = undefined));
  roots.forEach((r) => (niveles[r] = 0));

  let changed = true;
  let iter = 0;
  const maxIter = ids.length + 5;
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
        if (niveles[id] === undefined || niveles[id] > targetParentMax) {
          niveles[id] = targetParentMax;
          changed = true;
        }
      }
    });
  }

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

  Object.keys(grupos).forEach((lvKey) => {
    const lv = parseInt(lvKey, 10);
    const nodes = grupos[lv];
    nodes.sort((a, b) => a.localeCompare(b));
  });

  const xSpacing = 220;
  const coupleSpacing = 220;
  const ySpacing = 220;
  const posiciones = {};

  Object.keys(grupos).forEach((lvKey) => {
    const lv = parseInt(lvKey, 10);
    const nodes = grupos[lv] || [];

    const orderedNodes = [...nodes];
    const processedCouples = new Set();

    const positionsForLevel = {};
    let currentX = 0;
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

    const maxX = Math.max(...Object.values(positionsForLevel), 0);
    const minX = Math.min(...Object.values(positionsForLevel), 0);
    const offsetX = -(minX + maxX) / 2;

    Object.keys(positionsForLevel).forEach((id) => {
      posiciones[id] = {
        x: Math.round(positionsForLevel[id] + offsetX),
        y: lv * ySpacing,
      };
    });
  });

  return posiciones;
}

function filtrarVistaFoco(focalPersonId, personas, relaciones) {
  if (!focalPersonId)
    return { personas: personas || [], relaciones: relaciones || [] };

  const personasById = Object.fromEntries(
    (personas || []).map((p) => [String(p.id), p])
  );
  const parientes = new Set([String(focalPersonId)]);

  function getParents(id) {
    const p = personasById[String(id)];
    if (!p) return [];
    const res = [];
    if (p.padreId) res.push(String(p.padreId));
    if (p.madreId) res.push(String(p.madreId));
    relaciones.forEach((r) => {
      const tipo = (r.tipo || "").toLowerCase();
      if (
        (tipo.includes("padre") || tipo.includes("parent")) &&
        String(r.persona2Id) === String(id)
      ) {
        res.push(String(r.persona1Id));
      }
    });
    return res;
  }

  function getChildren(id) {
    const children = [];
    relaciones.forEach((r) => {
      const tipo = (r.tipo || "").toLowerCase();
      if (
        (tipo.includes("hijo") || tipo.includes("child")) &&
        String(r.persona1Id) === String(id)
      ) {
        children.push(String(r.persona2Id));
      }
    });
    return children;
  }

  const ancestors = new Set();
  function walkAnc(id) {
    getParents(id).forEach((p) => {
      if (!ancestors.has(p)) {
        ancestors.add(p);
        walkAnc(p);
      }
    });
  }
  walkAnc(String(focalPersonId));

  const descendants = new Set();
  function walkDesc(id) {
    getChildren(id).forEach((c) => {
      if (!descendants.has(c)) {
        descendants.add(c);
        walkDesc(c);
      }
    });
  }
  walkDesc(String(focalPersonId));
  ancestors.forEach((a) => walkDesc(a));

  ancestors.forEach((a) => parientes.add(a));
  descendants.forEach((d) => parientes.add(d));

  const parientesArr = Array.from(parientes);
  const spouses = new Set();
  parientesArr.forEach((pid) => {
    relaciones.forEach((r) => {
      const tipo = (r.tipo || "").toLowerCase();
      if (
        (tipo.includes("hijo") || tipo.includes("child")) &&
        String(r.persona1Id) === String(pid)
      ) {
        const childId = String(r.persona2Id);
        const child = personasById[childId];
        if (!child) return;
        if (child.padreId && !parientes.has(String(child.padreId)))
          spouses.add(String(child.padreId));
        if (child.madreId && !parientes.has(String(child.madreId)))
          spouses.add(String(child.madreId));
      }
    });
  });

  spouses.forEach((s) => parientes.add(s));

  const finalPersonas = (personas || []).filter((p) =>
    parientes.has(String(p.id))
  );
  const finalRelaciones = (relaciones || []).filter(
    (r) =>
      parientes.has(String(r.persona1Id)) && parientes.has(String(r.persona2Id))
  );

  return { personas: finalPersonas, relaciones: finalRelaciones };
}

export default function TreeGraphReadOnly({
  treeId,
  personId,
  className = "",
  initialFocal = null,
}) {
  const [personasData, setPersonasData] = useState([]);
  const [relacionesData, setRelacionesData] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [focalPerson, setFocalPerson] = useState(initialFocal);
  const rfInstanceRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!treeId) return;
      try {
        const people = await getTreePeople(treeId);
        const rels = await getTreeRelationships(treeId);

        const relaciones = (rels || []).map((r) => {
          let tipo = (r.tipo || "").toLowerCase().trim();
          if (tipo === "parent") tipo = "padre-hijo";
          return { ...r, tipo };
        });

        if (!mounted) return;
        setPersonasData(people || []);
        setRelacionesData(relaciones || []);
      } catch (err) {
        console.error("Error cargando árbol (read-only):", err);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [treeId]);

  useEffect(() => {
    const posiciones = generarPosiciones(personasData, relacionesData);

    const nextNodes = (personasData || []).map((p) => {
      const id = String(p.id);
      const fullName = `${p.first_name ?? p.firstName ?? p.nombre ?? ""} ${
        p.last_name ?? p.lastName ?? p.apellido ?? ""
      }`.trim();
      const birthDate = p.birth_date ?? p.birthDate ?? null;

      return {
        id,
        type: "personNode",
        data: {
          label: fullName,
          birthDate,
          gender: (p.gender || "unknown").toLowerCase(),
          isFocal: String(p.id) === String(focalPerson),
          isTreeRoot: String(p.id) === String(personId),
        },
        position: posiciones[id] ?? { x: 0, y: 0 },
        draggable: false,
        selectable: true,
      };
    });

    const edgeColor = "#6b7280";
    const nextEdges = (relacionesData || []).map((r, index) => ({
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
      markerEnd: { type: "arrowclosed", color: edgeColor },
    }));

    setNodes(nextNodes);
    setEdges(nextEdges);

    requestAnimationFrame(() => {
      if (rfInstanceRef.current && rfInstanceRef.current.fitView) {
        try {
          rfInstanceRef.current.fitView({ padding: 0.15, duration: 300 });
        } catch {}
      }
    });
  }, [personasData, relacionesData, focalPerson]);

  function onNodeClick(_, node) {
    setFocalPerson(String(node.id));
  }

  return (
    <ReactFlowProvider>
      <div
        className={className}
        style={{ width: "100%", height: "100%", minHeight: 400 }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          fitView={false}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={true}
          onInit={(instance) => {
            rfInstanceRef.current = instance;
          }}
          style={{ width: "100%", height: "100%" }}
          defaultEdgeOptions={{ type: "smoothstep", animated: false }}
        >
          <Background
            variant="dots"
            gap={20}
            size={1.5}
            color="#d1d5db"
            style={{ backgroundColor: "#f8fafc" }}
          />
          <Controls
            showInteractive={true}
            style={{
              top: 8,
              right: 8,
              left: "auto",
              bottom: "auto",
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            }}
          />
        </ReactFlow>
      </div>
    </ReactFlowProvider>
  );
}
