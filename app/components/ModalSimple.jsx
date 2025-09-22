export default function ModalSimple({ title, children, onClose }) {
  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ width: "600px", maxWidth: "30%" }}> 
        <h2>{title}</h2>
        {children}
        <div style={{ marginTop: "20px" }}>
          <button
            onClick={onClose}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
