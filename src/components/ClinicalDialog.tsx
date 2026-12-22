import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'runeicons-react/icons/X';

export function ClinicalDialog({ title, children, onClose, wide = false }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const pressedBackdrop = useRef(false);

  useLayoutEffect(() => {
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

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.scrollTop = 0;
    const target = dialog.querySelector<HTMLInputElement>('input') ?? closeButton.current;
    target?.focus({ preventScroll: true });
  }, [title]);

  return <dialog ref={ref} className={wide ? 'clinical-dialog dialog-wide' : 'clinical-dialog'} aria-label={title}
    onCancel={onClose}
    onPointerDown={event => { pressedBackdrop.current = event.target === event.currentTarget; }}
    onClick={event => { if (pressedBackdrop.current && event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-inner">
      <button ref={closeButton} type="button" className="dialog-close" aria-label="Close dialog" onClick={onClose}><X size={22} aria-hidden="true" /></button>
      {children}
    </div>
  </dialog>;
}
