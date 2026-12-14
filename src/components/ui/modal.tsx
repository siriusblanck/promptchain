"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = { label: string; onClose: () => void; children: ReactNode };

/** A native <dialog>: focus stays inside, Esc and a backdrop click close it. */
export function Modal({ label, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className="modal" aria-label={label}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal__body">
        {children}
        <button type="button" className="modal__close" onClick={onClose} aria-label="Close">×</button>
      </div>
    </dialog>
  );
}
