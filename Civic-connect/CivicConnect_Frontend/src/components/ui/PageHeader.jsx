import React from 'react';

function PageHeader({ title, subtitle, icon, actions, variant = 'default' }) {
  return (
    <div className={`page-header page-header--${variant}`}>
      <div className="page-header__text">
        <h1 className="page-header__title">
          {icon && <span className="page-header__icon" aria-hidden="true">{icon}</span>}
          {title}
        </h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}

export default PageHeader;
