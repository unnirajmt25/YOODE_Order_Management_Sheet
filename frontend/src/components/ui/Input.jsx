import React from 'react';
import { clsx } from 'clsx';

export const Input = React.forwardRef(({ className, label, error, ...props }, ref) => {
  return (
    <div className="form-control">
      {label && <label className="form-label">{label}</label>}
      <input
        ref={ref}
        className={clsx('form-input', className)}
        {...props}
      />
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
