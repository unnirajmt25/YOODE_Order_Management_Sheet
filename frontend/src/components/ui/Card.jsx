import React from 'react';
import { clsx } from 'clsx';

export const Card = ({ className, children, ...props }) => {
  return (
    <div className={clsx('card', className)} {...props}>
      {children}
    </div>
  );
};

export const CardHeader = ({ className, title, action, icon: Icon, ...props }) => {
  return (
    <div className={clsx('card-header', className)} {...props}>
      {Icon && <Icon size={20} className="text-primary" />}
      <h3 className="card-title">{title}</h3>
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
};

export const CardBody = ({ className, children, ...props }) => {
  return (
    <div className={clsx('card-body', className)} {...props}>
      {children}
    </div>
  );
};
