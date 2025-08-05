
import React from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { IconX } from '../../constants';

const ActiveFiltersDisplay: React.FC = () => {
    const {
        setSelectedWatchlistFilters,
        setSelectedSentimentFilters,
        removeCategoryFilterPill,
        showProceduralAdminNews,
        setShowProceduralAdminNews,
        setSelectedMarketCapFilters,
        setSubSectorChecked,
        clearManualMarketCapFilter,
        setSelectedSalesGrowthFilters,
        clearManualSalesGrowthFilter,
        setSelectedProfitGrowthFilters,
        clearManualProfitGrowthFilter,
        setSelectedCompanyFilters,
        activeFilterCount,
        activeFiltersForDisplay,
        sectorFilters,
    } = useAppContext();

    const handleRemoveFilterPill = (type: string, value: any, isExclusion?: boolean) => {
        if (type === 'company') {
            setSelectedCompanyFilters(prev => prev.filter(c => c.id !== value));
        } else if (type === 'manualMarketCap') {
            clearManualMarketCapFilter();
            return;
        } else if (type === 'manualSalesGrowth') {
            clearManualSalesGrowthFilter();
            return;
        } else if (type === 'manualProfitGrowth') {
            clearManualProfitGrowthFilter();
            return;
        } else if (type === 'watchlist') {
            setSelectedWatchlistFilters(prev => prev.filter(id => id !== value));
        } else if (type === 'sentiment') {
            setSelectedSentimentFilters(prev => prev.filter(s => s !== value));
        } else if (type === 'category') {
            removeCategoryFilterPill(value, !!isExclusion);
        } else if (type === 'marketCap') {
            setSelectedMarketCapFilters(prev => prev.filter(mc => mc.label !== value));
        } else if (type === 'salesGrowth') {
            setSelectedSalesGrowthFilters(prev => prev.filter(f => f.label !== value));
        } else if (type === 'profitGrowth') {
            setSelectedProfitGrowthFilters(prev => prev.filter(f => f.label !== value));
        } else if (type === 'sector') {
            sectorFilters.forEach(group => {
                const sub = group.subCategories.find(s => s.name === value);
                if(sub) {
                    setSubSectorChecked(group.name, sub.name, false);
                }
            });
        }
    };

    if (activeFilterCount === 0) {
        return null;
    }
    
    const getPillClasses = (isExclusion?: boolean, isProcedural?: boolean) => {
        const base = 'rounded-lg flex items-center text-sm font-normal px-3 py-2 shadow-sm transition-colors w-full justify-between';
        if (isExclusion) {
            return `${base} bg-red-50 border border-red-200 text-red-800 hover:bg-red-100`;
        }
        if (isProcedural) {
            return `${base} bg-yellow-50 border border-yellow-200 text-yellow-800 hover:bg-yellow-100`;
        }
        return `${base} bg-blue-50 border border-blue-200 text-blue-800 hover:bg-blue-100`;
    };

    const getButtonClasses = (isExclusion?: boolean, isProcedural?: boolean) => {
        const base = 'ml-2 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors';
        if (isExclusion) {
            return `${base} bg-red-200 hover:bg-red-300 text-red-700`;
        }
        if (isProcedural) {
            return `${base} bg-yellow-200 hover:bg-yellow-300 text-yellow-700`;
        }
        return `${base} bg-blue-200 hover:bg-blue-300 text-blue-700`;
    };

    return (
        <div className="py-2 border-b border-gray-200">
            <div className="flex flex-col gap-2">
                {activeFiltersForDisplay.map(filter => (
                    <div
                        key={filter.id}
                        className={getPillClasses(filter.isExclusion)}
                    >
                        <span className="truncate pr-2">{filter.label}</span>
                        <button
                            onClick={() => handleRemoveFilterPill(filter.type, filter.value, filter.isExclusion)}
                            className={getButtonClasses(filter.isExclusion)}
                            aria-label={`Remove filter ${filter.label}`}
                        >
                            <IconX className="w-3 h-3" />
                        </button>
                    </div>
                ))}
                {showProceduralAdminNews && (
                    <div className={getPillClasses(false, true)}>
                        <span className="truncate pr-2">Procedural/Admin</span>
                        <button onClick={() => setShowProceduralAdminNews(false)} className={getButtonClasses(false, true)}
                         aria-label="Remove filter Procedural/Admin">
                            <IconX className="w-3 h-3" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActiveFiltersDisplay;