import React from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { IconCalendar } from '../../constants';

type DateFilterType = 'today' | '7days' | 'custom';

const DateInputButton: React.FC<{ value: string; onChange: (date: string) => void; id: string }> = ({ value, onChange, id }) => {
    const displayDate = value ? new Date(value+'T00:00:00Z').toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'}) : 'Select Date';
    return (
        <label htmlFor={id} className="relative cursor-pointer flex items-center bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-md px-2.5 py-1.5 text-xs text-gray-700 transition-colors w-full justify-center">
            <IconCalendar className="w-4 h-4 mr-1.5 text-gray-500" />
            <span>{displayDate}</span>
            <input 
                type="date" 
                id={id} 
                value={value} 
                onChange={e => onChange(e.target.value)}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10 focus:outline-none"
            />
        </label>
    );
};

const DateRangeFilter: React.FC = () => {
  const { 
    activeDateFilter, 
    setActiveDateFilter,
    customStartDate,
    setCustomStartDate,
    customEndDate,
    setCustomEndDate,
    dateRangeError
  } = useAppContext();

  const handleButtonClick = (filterType: 'today' | '7days') => {
    setActiveDateFilter(filterType);
  };

  return (
    <div className="pt-3">
      <h4 className="text-sm font-medium text-gray-700 uppercase mb-3">Date Range</h4>
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
            <button
                onClick={() => handleButtonClick('today')}
                className={`w-full px-2.5 py-1.5 text-xs font-medium rounded-md transition-all duration-150 focus:outline-none ${
                    activeDateFilter === 'today' 
                    ? 'bg-white border border-gray-400 shadow-sm text-gray-800' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent'
                }`}
            >
                Today
            </button>
            <button
                onClick={() => handleButtonClick('7days')}
                className={`w-full px-2.5 py-1.5 text-xs font-medium rounded-md transition-all duration-150 focus:outline-none ${
                    activeDateFilter === '7days' 
                    ? 'bg-white border border-gray-400 shadow-sm text-gray-800' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent'
                }`}
            >
                Last 7 Days
            </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
            <DateInputButton value={customStartDate} onChange={setCustomStartDate} id="sidebarStartDate" />
            <DateInputButton value={customEndDate} onChange={setCustomEndDate} id="sidebarEndDate" />
        </div>
        {dateRangeError && (
          <p className="text-red-500 text-xs mt-1 text-center">{dateRangeError}</p>
        )}
      </div>
    </div>
  );
};

export default DateRangeFilter;