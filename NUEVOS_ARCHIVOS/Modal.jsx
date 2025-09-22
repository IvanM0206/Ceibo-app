// Modal.jsx
import React from "react";
import "./App.css";

export default function Modal({ title, children, onClose, onSubmit }) {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{title}</h2>
        {children}
        <div className="modal-buttons">
          <button onClick={onSubmit}>Aceptar</button>
          <button onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}


