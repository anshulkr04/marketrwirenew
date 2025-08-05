import React from 'react';
import FilterSection from './FilterSection';
import { useAppContext } from '../../contexts/AppContext';
import { MarketCapFilterOptions } from '../../constants';
import { MarketCapRange } from '../../types';
import { IconChevronRight } from '../../constants';

const MarketCapFilter: React.FC = () => {
  const {
    selectedMarketCapFilters,
    setSelectedMarketCapFilters,
    marketCapCounts,
    manualMarketCapMin,
    setManualMarketCapMin,
    manualMarketCapMax,
    setManualMarketCapMax,
    applyManualMarketCapFilter,
    clearManualMarketCapFilter,
    appliedManualMarketCapFilter,
  } = useAppContext();

  const handleCheckboxChange = (option: MarketCapRange) => {
    setSelectedMarketCapFilters(prev => {
      const isSelected = prev.some(p => p.label === option.label);
      if (isSelected) {
        return prev.filter(p => p.label !== option.label);
      } else {
        return [...prev, option];
      }
    });
  };

  const hasManualFilter = appliedManualMarketCapFilter !== null;
  const isButtonDisabled = !manualMarketCapMin && !manualMarketCapMax;

  return (
    <FilterSection title="Market Cap">
      {MarketCapFilterOptions.map((option) => {
        const labelParts = option.label.match(/(.+?)(\s\(.+\))/);
        return (
          <label key={option.label} className="flex items-center justify-between space-x-2 text-sm text-gray-600 hover:bg-gray-100 p-1 rounded-md cursor-pointer">
            <div className="flex items-center space-x-2 truncate">
              <input
                type="checkbox"
                className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 focus:ring-offset-0 flex-shrink-0"
                checked={!hasManualFilter && selectedMarketCapFilters.some(p => p.label === option.label)}
                onChange={() => handleCheckboxChange(option)}
                disabled={hasManualFilter}
              />
              <span className="truncate">
                {labelParts ? (
                  <>
                    {labelParts[1]}
                    <span className="text-xs text-gray-500">{labelParts[2]}</span>
                  </>
                ) : (
                  option.label
                )}
              </span>
            </div>
            {marketCapCounts[option.label] > 0 && (
              <span className="text-xs font-medium bg-gray-200 text-gray-700 rounded-full h-5 flex items-center justify-center px-2 min-w-[20px] flex-shrink-0">
                  {marketCapCounts[option.label]}
              </span>
            )}
          </label>
        );
      })}
      <div className="pt-3 mt-2 border-t border-gray-200">
        <label className="text-xs font-medium text-gray-500">Enter Price Range (in Cr)</label>
        <div className="flex items-center space-x-1.5 mt-1">
          <input
            type="number"
            placeholder="Min"
            value={manualMarketCapMin}
            onChange={e => setManualMarketCapMin(e.target.value)}
            className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <span className="text-gray-500">-</span>
          <input
            type="number"
            placeholder="Max"
            value={manualMarketCapMax}
            onChange={e => setManualMarketCapMax(e.target.value)}
            className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={applyManualMarketCapFilter}
            className={`p-2 rounded-md border transition-colors ${
                isButtonDisabled
                ? 'bg-gray-200 border-gray-200 cursor-not-allowed'
                : 'bg-blue-600 border-blue-600 hover:bg-blue-700'
            }`}
            disabled={isButtonDisabled}
            aria-label="Apply manual market cap filter"
          >
            <IconChevronRight className={`w-4 h-4 transition-colors ${isButtonDisabled ? 'text-gray-400' : 'text-white'}`} />
          </button>
        </div>
        {hasManualFilter && (
            <button onClick={clearManualMarketCapFilter} className="text-xs text-blue-600 hover:underline mt-1.5">
              Clear
            </button>
        )}
      </div>
    </FilterSection>
  );
};

export default MarketCapFilter;