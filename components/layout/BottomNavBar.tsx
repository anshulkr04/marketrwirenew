
import React from 'react';
import { IconMenu2, IconSearch, IconFilter, IconFilterFilled } from '../../constants';

interface BottomNavBarProps {
  onMenuClick: () => void;
  onSearchClick: () => void;
  onFilterClick: () => void;
  isFilterAvailable: boolean;
  activeFilterCount: number;
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ onMenuClick, onSearchClick, onFilterClick, isFilterAvailable, activeFilterCount }) => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 shadow-top z-30 flex items-center justify-around">
      <button onClick={onMenuClick} className="flex flex-col items-center justify-center text-gray-600 hover:text-blue-600 w-1/3 py-1">
        <IconMenu2 className="w-6 h-6" />
        <span className="text-xs mt-1">Menu</span>
      </button>
      <button onClick={onSearchClick} className="flex flex-col items-center justify-center text-gray-600 hover:text-blue-600 w-1/3 py-1">
        <IconSearch className="w-6 h-6" />
        <span className="text-xs mt-1">Search</span>
      </button>
      <button onClick={onFilterClick} disabled={!isFilterAvailable} className="flex flex-col items-center justify-center text-gray-600 hover:text-blue-600 disabled:text-gray-300 disabled:cursor-not-allowed relative w-1/3 py-1">
        {activeFilterCount > 0 ? <IconFilterFilled className="w-6 h-6 text-black" /> : <IconFilter className="w-6 h-6" />}
        <span className="text-xs mt-1">Filter</span>
        {activeFilterCount > 0 && (
            <span className="absolute top-0 right-1/2 translate-x-[24px] flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
                {activeFilterCount}
            </span>
        )}
      </button>
    </div>
  );
};

export default BottomNavBar;
