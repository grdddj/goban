import { useEffect, useRef } from 'react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'default';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      cancelButtonRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      className="confirm-dialog-overlay fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: 'rgba(26, 24, 22, 0.5)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        ref={dialogRef}
        className="confirm-dialog bg-surface rounded-2xl w-full max-w-[360px] overflow-hidden"
        style={{
          boxShadow: `
            0 24px 48px rgba(26, 24, 22, 0.2),
            0 12px 24px rgba(26, 24, 22, 0.15),
            0 0 0 1px rgba(26, 24, 22, 0.05)
          `,
          animation: 'scaleIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="flex justify-center" style={{ paddingTop: '32px', paddingBottom: '16px' }}>
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center ${
              isDanger ? 'bg-error-bg' : 'bg-accent-light'
            }`}
          >
            {isDanger ? (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-error"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-accent"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="text-center" style={{ padding: '0 24px 24px' }}>
          <h2
            id="confirm-dialog-title"
            className="text-xl font-medium text-text-primary mb-2"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </h2>
          <p className="text-text-secondary text-sm leading-relaxed">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col" style={{ padding: '0 24px 24px', gap: '10px' }}>
          <button
            onClick={onConfirm}
            className={`btn w-full ${isDanger ? 'bg-error text-white hover:bg-[#a83d33]' : 'btn-primary'}`}
            style={isDanger ? { boxShadow: '0 2px 8px rgba(196, 72, 60, 0.3)' } : undefined}
            aria-label={`Confirm: ${confirmLabel}`}
          >
            {confirmLabel}
          </button>
          <button
            ref={cancelButtonRef}
            onClick={onCancel}
            className="btn btn-secondary w-full"
            aria-label="Cancel dialog"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
