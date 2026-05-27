import React from 'react';

function StatCard({ icon, label, value, variant = 'primary', hint, onClick, className = '' }) {
  const isClickable = typeof onClick === 'function';
  const Tag = isClickable ? 'button' : 'div';
  return (
    <Tag
      type={isClickable ? 'button' : undefined}
      onClick={onClick}
      className={`stat-card stat-card--${variant} ${isClickable ? 'stat-card--clickable' : ''} ${className}`.trim()}
    >
      <div className="stat-card__icon" aria-hidden="true">{icon}</div>
      <div className="stat-card__body">
        <div className="stat-card__label">{label}</div>
        <div className="stat-card__value">{value}</div>
        {hint && <div className="stat-card__hint">{hint}</div>}
      </div>
    </Tag>
  );
}

export default StatCard;
