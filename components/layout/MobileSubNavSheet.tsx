import React from 'react';
import { IconX, IconCheck } from '../../constants';

interface Tab {
  key: string;
  name: string;
}

interface MobileSubNavSheetProps {
  isOpen: boolean;
  onClose: () => void;
  tabs: Tab[];
  activeTabKey: string;
  onTabClick: (tabKey: string) => void;
}

const MobileSubNavSheet: React.FC<MobileSubNavSheetProps> = ({ isOpen, onClose, tabs, activeTabKey, onTabClick }) => {
  const handleTabClick = (tabKey: string) => {
    onTabClick(tabKey);
  };
  
  return (
    <>
      <div 
        className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ease-in-out lg:hidden ${isOpen ? 'bg-opacity-50' : 'bg-opacity-0 pointer-events-none'}`} 
        onClick={onClose}
        aria-hidden="true"
      ></div>
      <div 
        className={`fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg z-50 transition-transform duration-300 ease-in-out lg:hidden ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h2 className="font-semibold text-lg text-gray-800">Select a category</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-200" aria-label="Close">
            <IconX className="w-5 h-5" />
          </button>
        </div>
        <nav className="p-4 space-y-1 max-h-[60vh] overflow-y-auto">
          {tabs.map((tab) => {
            const isActive = tab.key === activeTabKey;
            return (
                <button
                key={tab.key}
                onClick={() => handleTabClick(tab.key)}
                className={`w-full flex items-center justify-between px-4 py-3 text-base font-medium rounded-lg transition-colors duration-150
                ${isActive 
                    ? 'bg-gray-100 text-gray-900 font-bold' 
                    : 'text-gray-600 hover:bg-gray-100'}`
                }
                >
                    <span>{tab.name}</span>
                    {isActive && <IconCheck className="w-5 h-5 text-gray-800" />}
                </button>
            )
          })}
        </nav>
      </div>
    </>
  );
};

export default MobileSubNavSheet;