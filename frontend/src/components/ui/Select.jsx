import React from 'react';
import { clsx } from 'clsx';

export const Select = React.forwardRef(({ className, label, options = [], error, ...props }, ref) => {
  return (
    <div className="form-control">
      {label && <label className="form-label">{label}</label>}
      <select
        ref={ref}
        className={clsx('form-input', className)}
        {...props}
      >
        {options.map((opt, i) => (
          <option key={i} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <span className="text-xs text-danger">{error}</span>}
    </div>
  );
});

Select.displayName = 'Select';
