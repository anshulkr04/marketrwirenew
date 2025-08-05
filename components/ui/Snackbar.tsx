
import React, { useEffect } from 'react';
import { IconX } from '../../constants';

interface SnackbarProps {
  message: string;
  isOpen: boolean;
  onClose: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
}

const Snackbar: React.FC<SnackbarProps> = ({ message, isOpen, onClose, action, duration = 6000 }) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-gray-900 text-white rounded-lg shadow-lg flex items-center p-3 z-50 transition-all duration-300 ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'}`}
      role="alert"
      aria-live="assertive"
    >
      <span className="text-sm flex-grow mr-4">{message}</span>
      <div className="flex items-center space-x-3 flex-shrink-0">
        {action && (
          <button
            onClick={action.onClick}
            className="font-semibold text-blue-400 hover:text-blue-300 text-sm uppercase tracking-wider focus:outline-none"
          >
            {action.label}
          </button>
        )}
        <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none" aria-label="Close">
            <IconX className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Snackbar;
