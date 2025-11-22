import React from 'react';

const Card = ({ 
  children, 
  className = '', 
  hover = false,
  onClick,
  padding = true,
  ...props 
}) => {
  const baseClasses = 'bg-white rounded-xl shadow-sm border border-gray-200 transition-all duration-200';
  const hoverClasses = hover ? 'hover:shadow-lg hover:border-gray-300 hover:-translate-y-0.5 cursor-pointer' : '';
  const paddingClasses = padding ? 'p-6' : '';
  
  return (
    <div
      className={`${baseClasses} ${hoverClasses} ${paddingClasses} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
