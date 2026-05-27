import React from 'react';

function Button({
  variant = 'primary',
  size,
  className = '',
  type,
  children,
  ...rest
}) {
  const sizeClass = size === 'small' ? ' btn-small' : '';
  const extraClass = className ? ` ${className}` : '';
  const fullClass = `btn btn-${variant}${sizeClass}${extraClass}`;

  return (
    <button type={type} className={fullClass} {...rest}>
      {children}
    </button>
  );
}

export default Button;
