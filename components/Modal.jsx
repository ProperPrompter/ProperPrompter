'use client';
import { useEffect } from 'react';

export default function Modal({ open, onClose, children, className = '' }) {
  useEffect(() => {
    function onKey(e){ if (e.key === 'Escape') onClose?.(); }
    if (open) {
      document.addEventListener('keydown', onKey);
      // prevent page scroll behind modal
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
    }
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className={`modal tweet-modal ${className}`} role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
        <button className="modal-x" aria-label="Close" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
}
