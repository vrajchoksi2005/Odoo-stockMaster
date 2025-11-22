import React from 'react';
import { ChevronDown } from 'lucide-react';

const Dropdown = ({ 
  label, 
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  error,
  disabled = false,
  required = false,
  className = '',
  icon: Icon,
}) => {
  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <select
          value={value}
          onChange={onChange}
          disabled={disabled}
          className={`w-full px-4 py-2.5 ${Icon ? 'pl-10' : ''} pr-10 appearance-none border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 ${
            error
              ? 'border-danger focus:ring-danger focus:border-danger'
              : 'border-gray-300 focus:ring-primary focus:border-primary'
          } ${disabled ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-white cursor-pointer'}`}
        >
          <option value="">{placeholder}</option>
          {options.map((option, index) => (
            <option key={index} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </div>
      {error && (
        <p className="mt-1 text-sm text-danger animate-slideDown">{error}</p>
      )}
    </div>
  );
};

export default Dropdown;
