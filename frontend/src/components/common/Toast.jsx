import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const Toast = ({ 
  message, 
  type = 'info', 
  onClose,
  duration = 5000,
  position = 'top-right',
}) => {
  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);
  
  const types = {
    success: {
      bgColor: 'bg-green-500',
      icon: CheckCircle,
      borderColor: 'border-green-600',
    },
    error: {
      bgColor: 'bg-red-500',
      icon: AlertCircle,
      borderColor: 'border-red-600',
    },
    warning: {
      bgColor: 'bg-amber-500',
      icon: AlertTriangle,
      borderColor: 'border-amber-600',
    },
    info: {
      bgColor: 'bg-blue-500',
      icon: Info,
      borderColor: 'border-blue-600',
    },
  };
  
  const positions = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
  };
  
  const Icon = types[type].icon;
  
  return (
    <div className={`fixed ${positions[position]} z-50 animate-slideInRight`}>
      <div className={`${types[type].bgColor} text-white px-6 py-4 rounded-lg shadow-lg border-l-4 ${types[type].borderColor} min-w-[300px] max-w-md`}>
        <div className="flex items-start">
          <Icon className="w-6 h-6 mr-3 flex-shrink-0" />
          <p className="flex-1 text-sm font-medium">{message}</p>
          <button
            onClick={onClose}
            className="ml-3 text-white/80 hover:text-white transition-colors"
            aria-label="Close notification"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toast;
