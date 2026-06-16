import React from 'react';
import { clsx } from 'clsx';

export const Badge = ({ className, variant = 'primary', children, ...props }) => {
  return (
    <span className={clsx('badge', `badge-${variant}`, className)} {...props}>
      {children}
    </span>
  );
};
