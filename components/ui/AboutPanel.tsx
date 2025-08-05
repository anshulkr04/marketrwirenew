import React, { useEffect } from 'react';
import { IconX } from '../../constants';

interface AboutPanelProps {
  title: string;
  content: string;
  isVisible: boolean;
  onClose: () => void;
}

const AboutPanel: React.FC<AboutPanelProps> = ({
  title,
  content,
  isVisible,
  onClose,
}) => {
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isVisible) {
      document.addEventListener('keydown', handleEscKey);
    }
    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isVisible, onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ease-in-out
                   ${isVisible ? 'bg-opacity-60' : 'bg-opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden={!isVisible}
      ></div>
      <div
        className={`fixed top-0 right-0 h-full bg-white shadow-2xl z-50 flex flex-col
                   w-full md:w-3/5 lg:w-1/2 xl:w-2/5 max-w-[700px] min-w-[320px]
                   transform transition-transform duration-300 ease-in-out panel-gpu
                   ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isVisible}
        aria-labelledby="about-panel-title"
      >
        <div className="flex items-center p-4 border-b border-gray-200 bg-gray-50">
          <h2 id="about-panel-title" className="text-lg font-semibold text-gray-800">{title}</h2>
        </div>

        <div className="flex-grow p-6 overflow-y-auto pb-24 lg:pb-6">
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{content}</p>
        </div>
      </div>

      {/* Mobile Floating Close Button */}
      <button
        onClick={onClose}
        className={`lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-full shadow-lg transition-all duration-300 ease-in-out transform
                    ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0 pointer-events-none'}`}
        aria-label="Close about panel"
      >
        <IconX className="w-5 h-5" />
        <span>Close</span>
      </button>
    </>
  );
};

export default AboutPanel;