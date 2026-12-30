import { useEffect, useRef } from 'react';

/** Fenêtre modale native : focus, Échap et arrière-plan gérés par le navigateur. */
export default function Dialog({ label, onClose, className = '', children, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    document.documentElement.classList.add('locked');
    return () => { document.documentElement.classList.remove('locked'); if (el.open) el.close(); };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`dialog ${className}`}
      onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); onClose(); } }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}
      {...props}
    >
      {children}
    </dialog>
  );
}
