import React from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { IconCalendar } from '../../constants';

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

const InlineDateRangeFilter: React.FC = () => {
    const { 
        activeDateFilter, 
        setActiveDateFilter,
        customStartDate,
        setCustomStartDate,
        customEndDate,
        setCustomEndDate,
        dateRangeError
    } = useAppContext();

    const handleButtonClick = (filterType: 'today' | '7days' | '1month' | '6months') => {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        
        if (filterType === 'today') {
            setActiveDateFilter('today');
        } else if (filterType === '7days') {
            setActiveDateFilter('7days');
        } else {
            setActiveDateFilter('custom');
            if (filterType === '1month') {
                const oneMonthAgo = new Date();
                oneMonthAgo.setMonth(today.getMonth() - 1);
                setCustomStartDate(oneMonthAgo.toISOString().split('T')[0]);
                setCustomEndDate(todayStr);
            } else if (filterType === '6months') {
                const sixMonthsAgo = new Date();
                sixMonthsAgo.setMonth(today.getMonth() - 6);
                setCustomStartDate(sixMonthsAgo.toISOString().split('T')[0]);
                setCustomEndDate(todayStr);
            }
        }
    };

    const isDateRangeActive = (months: number) => {
        if (activeDateFilter !== 'custom') return false;
        try {
            const start = new Date(customStartDate + 'T00:00:00Z');
            const end = new Date(customEndDate + 'T00:00:00Z');
            const today = new Date();
            today.setUTCHours(0, 0, 0, 0);

            if (end.getTime() !== today.getTime()) {
                return false;
            }

            const expectedStart = new Date(today);
            expectedStart.setUTCMonth(today.getUTCMonth() - months);
            
            const diff = Math.abs(start.getTime() - expectedStart.getTime());
            const daysDiff = diff / (1000 * 60 * 60 * 24);

            return daysDiff <= 2;
        } catch (e) {
            return false;
        }
    };
  
    const buttonBaseClasses = "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150 focus:outline-none";
    const activeClasses = "bg-white border border-gray-400 shadow-sm text-gray-800";
    const inactiveClasses = "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent";

    return (
        <div className="mt-4 p-4 bg-gray-50 border border-dashed rounded-lg max-w-md mx-auto">
            <p className="text-sm text-center text-gray-600 mb-3">Try adjusting the date range:</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button onClick={() => handleButtonClick('today')} className={`${buttonBaseClasses} ${activeDateFilter === 'today' ? activeClasses : inactiveClasses}`}>Today</button>
                <button onClick={() => handleButtonClick('7days')} className={`${buttonBaseClasses} ${activeDateFilter === '7days' ? activeClasses : inactiveClasses}`}>7 Days</button>
                <button onClick={() => handleButtonClick('1month')} className={`${buttonBaseClasses} ${isDateRangeActive(1) ? activeClasses : inactiveClasses}`}>1 Month</button>
                <button onClick={() => handleButtonClick('6months')} className={`${buttonBaseClasses} ${isDateRangeActive(6) ? activeClasses : inactiveClasses}`}>6 Months</button>
            </div>
            <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-gray-200">
                <DateInputButton value={customStartDate} onChange={setCustomStartDate} id="emptyStateStartDate" />
                <span className="text-gray-500">-</span>
                <DateInputButton value={customEndDate} onChange={setCustomEndDate} id="emptyStateEndDate" />
            </div>
             {dateRangeError && (
              <p className="text-red-500 text-xs mt-2 text-center">{dateRangeError}</p>
            )}
        </div>
    );
};

interface EmptyStateWithDateFilterProps {
    message: string;
    icon?: React.ReactNode;
}

const EmptyStateWithDateFilter: React.FC<EmptyStateWithDateFilterProps> = ({ message, icon }) => {
    return (
        <div className="text-center py-10 text-gray-500">
            {icon}
            <p>{message}</p>
            <InlineDateRangeFilter />
        </div>
    );
};

export default EmptyStateWithDateFilter;