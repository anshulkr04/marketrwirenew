import React from 'react';
import { IconX } from '../../constants';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  items: string[];
}

const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose, title, items }) => {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black z-[51] transition-opacity duration-300 ease-in-out lg:hidden ${isOpen ? 'bg-opacity-50' : 'bg-opacity-0 pointer-events-none'}`} 
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div 
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg z-[52] transition-transform duration-300 ease-in-out lg:hidden ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h2 id="info-modal-title" className="font-semibold text-lg text-gray-800">{title}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-200" aria-label="Close">
            <IconX className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 max-h-[50vh] overflow-y-auto">
          <ul className="divide-y divide-gray-200">
            {items.map((item, index) => (
              <li key={index} className="py-3 text-sm text-gray-700">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default InfoModal;
