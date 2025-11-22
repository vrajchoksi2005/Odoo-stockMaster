import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  icon: Icon,
  ...props 
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm';
  
  const variants = {
    primary: 'bg-primary hover:bg-primary-dark text-white hover:shadow-md active:scale-[0.98] focus:ring-primary/50',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300 active:scale-[0.98] focus:ring-gray-400/50',
    danger: 'bg-danger hover:bg-red-700 text-white hover:shadow-md active:scale-[0.98] focus:ring-danger/50',
    success: 'bg-success hover:bg-green-700 text-white hover:shadow-md active:scale-[0.98] focus:ring-success/50',
    warning: 'bg-warning hover:bg-amber-600 text-white hover:shadow-md active:scale-[0.98] focus:ring-warning/50',
    outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white active:scale-[0.98] focus:ring-primary/50',
    ghost: 'text-gray-700 hover:bg-gray-100 shadow-none active:scale-[0.98] focus:ring-gray-400/50',
  };
  
  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-6 py-3 text-lg',
  };
  
  return (
    <button
      type={type}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading...
        </>
      ) : (
        <>
          {Icon && <Icon className="w-5 h-5 mr-2" />}
          {children}
        </>
      )}
    </button>
  );
};

export default Button;
