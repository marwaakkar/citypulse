import { useEffect, useRef } from 'react';

export default function ConfirmModal({ open, title, message, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className="modal" onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <div className="modal-icon">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      <div className="modal-actions">
        <button type="button" className="modal-cancel" onClick={onCancel}>Annuler</button>
        <button type="button" className="modal-confirm" onClick={onConfirm}>Supprimer</button>
      </div>
    </dialog>
  );
}