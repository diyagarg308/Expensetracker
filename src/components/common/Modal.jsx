import { useEffect } from "react";

export function Modal({ isOpen, onClose, title, eyebrow, children, footer, className = "" }) {
  // Close on ESC key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={`modal-card reusable-modal-dialog ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            {eyebrow && <span className="modal-eyebrow">{eyebrow}</span>}
            {title && <h3>{title}</h3>}
          </div>
          <button
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-body-content">
          {children}
        </div>

        {footer && <div className="modal-footer-zone">{footer}</div>}
      </div>
    </div>
  );
}
