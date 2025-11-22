import React, { useState } from 'react';

const Input = ({ 
  label, 
  type = 'text', 
  name,
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  required = false,
  className = '',
  icon: Icon,
  ...props 
}) => {
  const [focused, setFocused] = useState(false);
  const hasValue = value !== undefined && value !== null && value !== '';
  
  return (
    <div className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className={`block text-sm font-medium mb-2 transition-colors duration-200 ${
            error ? 'text-danger' : focused ? 'text-primary' : 'text-gray-700'
          }`}
        >
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full px-4 py-2.5 ${Icon ? 'pl-10' : ''} border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 ${
            error
              ? 'border-danger focus:ring-danger focus:border-danger'
              : 'border-gray-300 focus:ring-primary focus:border-primary'
          } ${disabled ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-white'}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-sm text-danger animate-slideDown">{error}</p>
      )}
    </div>
  );
};

export default Input;
