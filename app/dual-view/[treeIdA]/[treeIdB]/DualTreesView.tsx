"use client";

import React from "react";
import { useParams } from "next/navigation";
import TreeGraphReadOnly from "../../../components/TreeGraphReadOnly";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function DualTreeView() {

  const params = useParams();

  const treeIdLeft = params.treeIdA;
  const treeIdRight = params.treeIdB;

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#f3f4f6",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 20px",
          background: "#ffffff",
          borderBottom: "1px solid #e5e7eb",
          boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          zIndex: 10,
        }}
      >
        <Button variant="ghost" size="sm" style={{
          cursor: "pointer"
        }} asChild onClick={() => {
            window.location.href = "/duplicates";
        }}>
          <div>
            <ArrowLeft className="h-4 w-4" />
            Volver
          </div>
        </Button>

        <h1
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: "#374151",
          }}
        >
          Comparación de Árboles Genealógicos
        </h1>

        <div style={{ width: 80 }} />
      </div>

      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          padding: 12,
          overflow: "hidden",
        }}
      >
        {/* Árbol A */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "white",
            borderRadius: 10,
            overflow: "hidden",
            boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              padding: "10px 14px",
              borderBottom: "1px solid #e6edf3",
              background: "#f9fafb",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Árbol A (ID: {treeIdLeft})
          </div>

          <div style={{ flex: 1 }}>
            <TreeGraphReadOnly treeId={treeIdLeft} />
          </div>
        </div>

        {/* Árbol B */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "white",
            borderRadius: 10,
            overflow: "hidden",
            boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              padding: "10px 14px",
              borderBottom: "1px solid #e6edf3",
              background: "#f9fafb",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Árbol B (ID: {treeIdRight})
          </div>

          <div style={{ flex: 1 }}>
            <TreeGraphReadOnly treeId={treeIdRight} />
          </div>
        </div>
      </div>
    </div>
  );
}
