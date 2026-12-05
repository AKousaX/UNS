import { useEffect, useId, useRef, type ReactNode } from 'react';

type BottomSheetProps = {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** Native modal: focus containment, Escape dismissal and focus restoration. */
export function BottomSheet({ title, open, onClose, children }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const backdropPressed = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      if (previousFocus.current?.isConnected) previousFocus.current.focus({ preventScroll: true });
      previousFocus.current = null;
      backdropPressed.current = false;
    };
  }, [open]);

  return (
    <dialog ref={dialogRef} className="bottom-sheet" aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onPointerDown={event => { backdropPressed.current = event.target === event.currentTarget; }}
      onPointerCancel={() => { backdropPressed.current = false; }}
      onClick={event => {
        if (backdropPressed.current && event.target === event.currentTarget) onClose();
        backdropPressed.current = false;
      }}>
      <section className="sheet-content">
        <header className="sheet-header">
          <h2 id={titleId}>{title}</h2>
          <button ref={closeRef} type="button" aria-label="إغلاق" onClick={onClose}>×</button>
        </header>
        <div className="sheet-body">{children}</div>
      </section>
    </dialog>
  );
}
