import { useEffect, useRef } from "react";
import { AlertCircle, X } from "lucide-react";

/** Accessible confirmation dialog in the existing modal style. */
export default function ConfirmModal({
  title,
  children,
  confirmLabel = "Confirm",
  busyLabel = "Working...",
  confirmIcon = null,
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const confirmRef = useRef(null);

  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  return (
    <div
      className="modal-overlay"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}
    >
      <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <AlertCircle size={24} className="modal-icon" />
          <h3 id="modal-title">{title}</h3>
          <button className="modal-close" onClick={onCancel} disabled={busy} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-actions">
          <button className="modal-cancel" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            ref={confirmRef}
            className={`modal-submit ${danger ? "danger" : ""} ${busy ? "submitting" : ""}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? <div className="spinner" /> : confirmIcon}
            <span>{busy ? busyLabel : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
