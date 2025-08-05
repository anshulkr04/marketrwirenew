import React from 'react';
import FilterSection from './FilterSection';
import { useAppContext } from '../../contexts/AppContext';
import { GrowthFilterOptions } from '../../constants';
import { GrowthRange } from '../../types';
import { IconChevronRight } from '../../constants';

const ProfitGrowthFilter: React.FC = () => {
  const {
    selectedProfitGrowthFilters,
    setSelectedProfitGrowthFilters,
    manualProfitGrowthMin,
    setManualProfitGrowthMin,
    manualProfitGrowthMax,
    setManualProfitGrowthMax,
    applyManualProfitGrowthFilter,
    clearManualProfitGrowthFilter,
    appliedManualProfitGrowthFilter,
  } = useAppContext();

  const handleCheckboxChange = (option: GrowthRange) => {
    setSelectedProfitGrowthFilters(prev => {
      const isSelected = prev.some(p => p.label === option.label);
      if (isSelected) {
        return prev.filter(p => p.label !== option.label);
      } else {
        return [...prev, option];
      }
    });
  };

  const hasManualFilter = appliedManualProfitGrowthFilter !== null;
  const isButtonDisabled = !manualProfitGrowthMin && !manualProfitGrowthMax;

  return (
    <FilterSection title="Profit Growth %">
      {GrowthFilterOptions.map((option) => (
        <label key={option.label} className="flex items-center justify-between space-x-2 text-sm text-gray-600 hover:bg-gray-100 p-1 rounded-md cursor-pointer">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 focus:ring-offset-0"
              checked={!hasManualFilter && selectedProfitGrowthFilters.some(p => p.label === option.label)}
              onChange={() => handleCheckboxChange(option)}
              disabled={hasManualFilter}
            />
            <span>{option.label}</span>
          </div>
        </label>
      ))}
      <div className="pt-3 mt-2 border-t border-gray-200">
        <label className="text-xs font-medium text-gray-500">Enter Range</label>
        <div className="flex items-center space-x-1.5 mt-1">
          <input
            type="number"
            placeholder="Min"
            value={manualProfitGrowthMin}
            onChange={e => setManualProfitGrowthMin(e.target.value)}
            className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <span className="text-gray-500">-</span>
          <input
            type="number"
            placeholder="Max"
            value={manualProfitGrowthMax}
            onChange={e => setManualProfitGrowthMax(e.target.value)}
            className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={applyManualProfitGrowthFilter}
            className={`p-2 rounded-md border transition-colors ${
                isButtonDisabled
                ? 'bg-gray-200 border-gray-200 cursor-not-allowed'
                : 'bg-blue-600 border-blue-600 hover:bg-blue-700'
            }`}
            disabled={isButtonDisabled}
            aria-label="Apply manual profit growth filter"
          >
            <IconChevronRight className={`w-4 h-4 transition-colors ${isButtonDisabled ? 'text-gray-400' : 'text-white'}`} />
          </button>
        </div>
        {hasManualFilter && (
            <button onClick={clearManualProfitGrowthFilter} className="text-xs text-blue-600 hover:underline mt-1.5">
              Clear
            </button>
        )}
      </div>
    </FilterSection>
  );
};

export default ProfitGrowthFilter;