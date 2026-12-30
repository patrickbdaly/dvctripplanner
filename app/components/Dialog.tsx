import { useEffect, useRef, type ReactNode } from 'react';
import { cx, sectionTitle } from '../lib/style';
import { Icon } from './Icon';

interface DialogProps {
  title: string;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}

/** The browser's own dialog, which handles focus and the Escape key */
export function Dialog({ title, onClose, wide, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={cx(
        'm-auto max-h-[85dvh] w-[94vw] rounded-2xl bg-page text-ink shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-xs',
        wide ? 'max-w-4xl' : 'max-w-lg',
      )}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface py-3 pr-3 pl-5">
        <h2 className={sectionTitle}>{title}</h2>
        <button
          type="button"
          className="rounded-lg p-1.5 hover:bg-brand-soft"
          aria-label="Close"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </header>
      <div className="space-y-4 p-5">{children}</div>
    </dialog>
  );
}
