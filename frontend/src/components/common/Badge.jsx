import React from 'react';

const Badge = ({ 
  children, 
  variant = 'default',
  size = 'md',
  className = '',
  pulse = false,
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 border';
  
  const variants = {
    default: 'bg-gray-100 text-gray-700 border-gray-200',
    primary: 'bg-blue-50 text-blue-700 border-blue-200',
    success: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    draft: 'bg-slate-50 text-slate-600 border-slate-200',
    waiting: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    ready: 'bg-blue-50 text-blue-700 border-blue-200',
    done: 'bg-green-50 text-green-700 border-green-200',
    canceled: 'bg-red-50 text-red-700 border-red-200',
    scheduled: 'bg-orange-50 text-orange-700 border-orange-200',
    shipped: 'bg-purple-50 text-purple-700 border-purple-200',
    delivered: 'bg-green-50 text-green-700 border-green-200',
    in_transit: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  
  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };
  
  const pulseClass = pulse ? 'animate-pulse-slow' : '';
  
  return (
    <span
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${pulseClass} ${className}`}
      {...props}
    >
      {pulse && (
        <span className="w-2 h-2 mr-1.5 bg-current rounded-full animate-pulse" />
      )}
      {children}
    </span>
  );
};

export default Badge;
