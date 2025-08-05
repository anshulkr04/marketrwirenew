import React from 'react';
import { NavLink } from 'react-router-dom';
import { NavItems, IconX } from '../../constants';
import { useAppContext } from '../../contexts/AppContext';

interface MobileNavSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileNavSheet: React.FC<MobileNavSheetProps> = ({ isOpen, onClose }) => {
  const { resetAllFilters } = useAppContext();

  const handleLinkClick = () => {
    resetAllFilters();
    onClose();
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
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h2 className="font-semibold text-lg text-gray-800">Menu</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-200" aria-label="Close">
            <IconX className="w-5 h-5" />
          </button>
        </div>
        <nav className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
          {NavItems.filter(item => item.pageId !== 'search').map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={handleLinkClick}
              className={({ isActive }) =>
                `flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors duration-150
                ${isActive 
                  ? 'bg-gray-100 text-gray-900 font-semibold' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'}`
              }
            >
              {({ isActive }) => (
                  <>
                      <span className="mr-4">{isActive ? item.activeIcon : item.icon}</span>
                      {item.name}
                  </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
};

export default MobileNavSheet;