import { useEffect, useRef } from 'react';
import { TrashIcon, QuestionIcon } from './Icons';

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
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
      }}
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        ref={dialogRef}
        className="confirm-dialog bg-white rounded-3xl w-full max-w-[340px] overflow-hidden"
        style={{
          padding: '8px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
          animation: 'dialogSlideIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="pt-8 pb-2 flex justify-center">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isDanger ? 'bg-red-50' : 'bg-blue-50'
            }`}
          >
            {isDanger ? (
              <TrashIcon className="w-8 h-8 text-error" />
            ) : (
              <QuestionIcon className="w-8 h-8 text-blue-500" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 text-center">
          <h2 id="confirm-dialog-title" className="text-xl font-bold text-text-primary mb-2">
            {title}
          </h2>
          <p className="text-text-secondary text-sm leading-relaxed">{message}</p>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className={`w-full py-3.5 rounded-xl font-semibold transition-all transform active:scale-[0.98] ${
              isDanger
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30 hover:shadow-red-500/40 hover:from-red-600 hover:to-red-700'
                : 'bg-gradient-to-r from-gray-800 to-gray-900 text-white shadow-lg shadow-gray-900/30 hover:shadow-gray-900/40'
            }`}
          >
            {confirmLabel}
          </button>
          <button
            ref={cancelButtonRef}
            onClick={onCancel}
            className="w-full py-3.5 rounded-xl font-semibold text-text-secondary bg-gray-100 hover:bg-gray-200 transition-all transform active:scale-[0.98]"
          >
            {cancelLabel}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes dialogSlideIn {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
