import React from 'react';import Button from './Button';
import { Hourglass } from 'lucide-react';


export default function ConfirmModal({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  icon = '',
  loading = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null;

  const confirmBtnClass =
    variant === 'danger'  ? 'btn btn-danger'  :
    variant === 'success' ? 'btn btn-success' :
                            'btn btn-primary';

  const handleBackdropClick = () => { if (!loading) onClose(); };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={handleBackdropClick}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(15, 23, 42, 0.55)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
        animation: 'cm-fadeIn 0.2s ease-out',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 10,
          maxWidth: 460, width: '100%',
          boxShadow: '0 20px 60px rgba(11, 61, 145, 0.25)',
          overflow: 'hidden',
          animation: 'cm-popIn 0.25s ease-out',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            height: 4,
            background: 'linear-gradient(to right, #FF9933 33%, #fff 33%, #fff 66%, #138808 66%)',
          }}
        />

        <div style={{ padding: '28px 28px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.6rem', marginBottom: 6 }} aria-hidden="true">{icon}</div>

          <h2
            id="confirm-modal-title"
            style={{
              fontFamily: 'Merriweather, Georgia, serif',
              fontSize: '1.3rem', fontWeight: 800,
              color: '#0B3D91', margin: '0 0 10px',
            }}
          >
            {title}
          </h2>

          {message && (
            <p style={{ color: '#5B6478', fontSize: '0.95rem', lineHeight: 1.55, margin: '0 0 22px' }}>
              {message}
            </p>
          )}

          <div style={{
            display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap',
          }}>
            <button
              onClick={onConfirm}
              disabled={loading}
              className={confirmBtnClass}
              style={{ minWidth: 140 }}
            >
              {loading ? 'Working…' : confirmLabel}
            </button>
            <Button
              onClick={onClose}
              disabled={loading}
               variant="outline"
              style={{ minWidth: 110 }}
            >
              {cancelLabel}
            </Button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes cm-fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes cm-popIn  { from { transform: scale(0.92); opacity: 0 } to { transform: scale(1); opacity: 1 } }
      `}</style>
    </div>
  );
}
