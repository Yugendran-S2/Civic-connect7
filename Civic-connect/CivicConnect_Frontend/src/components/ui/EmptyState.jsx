import React from 'react';

function EmptyState({ icon = '', title, description, action }) {
  return (
    <div className="gv-empty">
      <div className="gv-empty__icon" aria-hidden="true">{icon}</div>
      <h3 className="gv-empty__title">{title}</h3>
      {description && <p className="gv-empty__description">{description}</p>}
      {action && <div className="gv-empty__action">{action}</div>}
    </div>
  );
}

export default EmptyState;
