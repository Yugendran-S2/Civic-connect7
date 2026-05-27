import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function FieldError({ message }) {
  if (!message) return null;
  return (
    <div className="field-error" role="alert" aria-live="polite">
      <span className="field-error__icon" aria-hidden="true"><AlertTriangle size={18} /></span>
      <span>{message}</span>
    </div>
  );
}
