import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function ClinicalDialog({ title, children, onClose, wide = false }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => { closeButton.current?.focus({ preventScroll: true }); }, [title]);

  return <dialog ref={ref} className={`clinical-dialog ${wide ? 'dialog-wide' : ''}`} aria-label={title} onCancel={onClose} onClick={event => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <div className="dialog-inner">
      <button ref={closeButton} type="button" className="icon-button dialog-close" aria-label="Close dialog" onClick={onClose}><X size={22} /></button>
      {children}
    </div>
  </dialog>;
}
