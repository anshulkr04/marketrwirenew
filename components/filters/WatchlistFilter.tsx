
import React from 'react';
import FilterSection from './FilterSection';
import { useAppContext } from '../../contexts/AppContext';

const WatchlistFilter: React.FC = () => {
  const { watchlists, selectedWatchlistFilters, setSelectedWatchlistFilters } = useAppContext();

  const handleCheckboxChange = (watchlistId: number) => {
    setSelectedWatchlistFilters(prev => 
      prev.includes(watchlistId) 
        ? prev.filter(id => id !== watchlistId)
        : [...prev, watchlistId]
    );
  };

  return (
    <FilterSection title="Watchlists">
      {watchlists.map((watchlist) => (
        <label key={watchlist.id} className="flex items-center justify-between space-x-2 text-sm text-gray-600 hover:bg-gray-100 p-1 rounded-md cursor-pointer">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 focus:ring-offset-0"
              checked={selectedWatchlistFilters.includes(watchlist.id)}
              onChange={() => handleCheckboxChange(watchlist.id)}
            />
            <span className="truncate">{watchlist.name}</span>
          </div>
          {watchlist.count !== undefined && watchlist.count > 0 && (
            <span className="text-xs font-medium bg-gray-200 text-gray-700 rounded-full h-5 flex items-center justify-center px-2 min-w-[20px]">
                {watchlist.count}
            </span>
          )}
        </label>
      ))}
    </FilterSection>
  );
};

export default WatchlistFilter;
