import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext, FilterKey } from '../../contexts/AppContext';
import { IconX, IconChevronRight, IconSearch } from '../../constants';
import ActiveFiltersDisplay from '../filters/ActiveFiltersDisplay';
import { MarketCapFilterOptions, GrowthFilterOptions } from '../../constants';
import { MarketCapRange, Sentiment, Company, GrowthRange } from '../../types';

// Content-only components, logic is self-contained or from context.
const DateRangeFilterContent = () => {
    const { 
        activeDateFilter, 
        setActiveDateFilter,
        customStartDate,
        setCustomStartDate,
        customEndDate,
        setCustomEndDate,
        dateRangeError
    } = useAppContext();

    return (
        <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
                <button
                    onClick={() => setActiveDateFilter('today')}
                    className={`w-full px-2.5 py-1.5 text-xs font-medium rounded-md transition-all duration-150 focus:outline-none ${
                        activeDateFilter === 'today' 
                        ? 'bg-white border border-gray-400 shadow-sm text-gray-800' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent'
                    }`}
                >Today</button>
                <button
                    onClick={() => setActiveDateFilter('7days')}
                    className={`w-full px-2.5 py-1.5 text-xs font-medium rounded-md transition-all duration-150 focus:outline-none ${
                        activeDateFilter === '7days' 
                        ? 'bg-white border border-gray-400 shadow-sm text-gray-800' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-transparent'
                    }`}
                >Last 7 Days</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"/>
                <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"/>
            </div>
            {dateRangeError && <p className="text-red-500 text-xs mt-1">{dateRangeError}</p>}
        </div>
    );
};

const WatchlistFilterContent = () => {
    const { watchlists, selectedWatchlistFilters, setSelectedWatchlistFilters } = useAppContext();
    return (
        <div className="space-y-1">
            {watchlists.map((watchlist) => (
                <label key={watchlist.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center space-x-3">
                        <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                            checked={selectedWatchlistFilters.includes(watchlist.id)}
                            onChange={() => setSelectedWatchlistFilters(prev => prev.includes(watchlist.id) ? prev.filter(id => id !== watchlist.id) : [...prev, watchlist.id])}
                        />
                        <span className="text-sm">{watchlist.name}</span>
                    </div>
                    {watchlist.count !== undefined && watchlist.count > 0 && <span className="text-xs font-medium bg-gray-200 text-gray-700 rounded-full h-5 w-5 flex items-center justify-center">{watchlist.count}</span>}
                </label>
            ))}
        </div>
    );
};

const CompanySearchFilterContent = () => {
    const { companies: allCompanies, selectedCompanyFilters, setSelectedCompanyFilters } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState<Company[]>([]);
    const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
    const searchContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (searchTerm.trim().length > 1) {
            const lowerCaseQuery = searchTerm.toLowerCase();
            const selectedIds = new Set(selectedCompanyFilters.map(c => c.id));
            const matchingCompanies = allCompanies
                .filter(c => 
                    !selectedIds.has(c.id) &&
                    (c.company_name.toLowerCase().includes(lowerCaseQuery) || 
                     c.nse_code?.toLowerCase().includes(lowerCaseQuery))
                )
                .slice(0, 5);
            setSuggestions(matchingCompanies);
            setIsSuggestionsOpen(matchingCompanies.length > 0);
        } else {
            setIsSuggestionsOpen(false);
        }
    }, [searchTerm, allCompanies, selectedCompanyFilters]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setIsSuggestionsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const addCompanyFilter = (company: Company) => {
        setSelectedCompanyFilters(prev => [...prev, company]);
        setSearchTerm('');
        setIsSuggestionsOpen(false);
    };

    const removeCompanyFilter = (companyId: number) => {
        setSelectedCompanyFilters(prev => prev.filter(c => c.id !== companyId));
    };

    return (
        <div className="space-y-4">
            <div className="relative" ref={searchContainerRef}>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IconSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input
                    type="search"
                    placeholder="Search for companies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => { if (suggestions.length > 0) setIsSuggestionsOpen(true); }}
                    className="w-full text-sm p-2 pl-9 border border-gray-300 rounded-md"
                />
                {isSuggestionsOpen && (
                    <div className="absolute mt-1 w-full bg-white rounded-md shadow-lg border z-10">
                        <ul>
                            {suggestions.map(company => (
                                <li key={company.id} onClick={() => addCompanyFilter(company)} className="px-3 py-2 text-sm cursor-pointer hover:bg-gray-100">
                                    {company.company_name}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
            {selectedCompanyFilters.length > 0 && (
                <div className="space-y-2">
                    <h5 className="text-xs font-semibold text-gray-500">SELECTED</h5>
                    <div className="flex flex-wrap gap-2">
                        {selectedCompanyFilters.map(company => (
                            <span key={company.id} className="flex items-center bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-1 rounded-full">
                                {company.company_name}
                                <button onClick={() => removeCompanyFilter(company.id)} className="ml-1.5 p-0.5 rounded-full text-blue-500 hover:bg-blue-200">
                                    <IconX className="w-3 h-3" />
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

const SentimentFilterContent = () => {
    const { selectedSentimentFilters, setSelectedSentimentFilters, sentimentCounts } = useAppContext();
    const sentiments = [
        { value: Sentiment.Positive, label: 'Positive', color: 'bg-green-500' },
        { value: Sentiment.Neutral, label: 'Neutral', color: 'bg-yellow-500' },
        { value: Sentiment.Negative, label: 'Negative', color: 'bg-red-500' },
    ];

    return (
        <div className="space-y-1">
            {sentiments.map((sentiment) => (
                <label key={sentiment.value} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center space-x-3">
                        <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                            checked={selectedSentimentFilters.includes(sentiment.value)}
                            onChange={() => setSelectedSentimentFilters(prev => prev.includes(sentiment.value) ? prev.filter(v => v !== sentiment.value) : [...prev, sentiment.value])}
                        />
                        <span className={`w-3 h-3 rounded-full ${sentiment.color}`}></span>
                        <span className="text-sm">{sentiment.label}</span>
                    </div>
                    {sentimentCounts[sentiment.value] > 0 && <span className="text-xs font-medium bg-gray-200 text-gray-700 rounded-full h-5 w-5 flex items-center justify-center">{sentimentCounts[sentiment.value]}</span>}
                </label>
            ))}
        </div>
    );
};

const MarketCapFilterContent = () => {
    const { selectedMarketCapFilters, setSelectedMarketCapFilters, marketCapCounts, manualMarketCapMin, setManualMarketCapMin, manualMarketCapMax, setManualMarketCapMax, applyManualMarketCapFilter, clearManualMarketCapFilter, appliedManualMarketCapFilter } = useAppContext();
    const hasManualFilter = appliedManualMarketCapFilter !== null;
    return (
        <div className="space-y-1">
            {MarketCapFilterOptions.map((option) => (
                <label key={option.label} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center space-x-3">
                        <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                            checked={!hasManualFilter && selectedMarketCapFilters.some(p => p.label === option.label)}
                            onChange={() => setSelectedMarketCapFilters(prev => prev.some(p => p.label === option.label) ? prev.filter(p => p.label !== option.label) : [...prev, option])}
                            disabled={hasManualFilter}
                        />
                        <span className="text-sm">{option.label}</span>
                    </div>
                     {marketCapCounts[option.label] > 0 && <span className="text-xs font-medium bg-gray-200 text-gray-700 rounded-full h-5 w-5 flex items-center justify-center">{marketCapCounts[option.label]}</span>}
                </label>
            ))}
            <div className="pt-3 mt-2 border-t border-gray-200">
                <label className="text-xs font-medium text-gray-500">Enter Price Range (in Cr)</label>
                <div className="flex items-center space-x-1.5 mt-1">
                    <input type="number" placeholder="Min" value={manualMarketCapMin} onChange={e => setManualMarketCapMin(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"/>
                    <span className="text-gray-500">-</span>
                    <input type="number" placeholder="Max" value={manualMarketCapMax} onChange={e => setManualMarketCapMax(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"/>
                    <button onClick={applyManualMarketCapFilter} className="p-2 rounded-md border border-gray-300 bg-white" disabled={!manualMarketCapMin && !manualMarketCapMax}><IconChevronRight className="w-4 h-4 text-gray-600" /></button>
                </div>
                {hasManualFilter && <button onClick={clearManualMarketCapFilter} className="text-xs text-blue-600 hover:underline mt-1.5">Clear</button>}
            </div>
        </div>
    );
};

const SectorCategoryFilterContent: React.FC<{type: 'sector' | 'category'}> = ({ type }) => {
    const { 
        sectorFilters, 
        setSubSectorChecked, 
        categoryFilters, 
        setSubCategoryChecked, 
        showProceduralAdminNews, 
        setShowProceduralAdminNews,
        isSelectAllCategoriesActive,
        toggleSelectAllCategories
    } = useAppContext();
    const source = type === 'sector' ? sectorFilters : categoryFilters;
    const sortedSource = useMemo(() => {
        if (type === 'category') {
            return [...source].sort((a,b) => b.subCategories.reduce((s, sub) => s + (sub.count || 0), 0) - a.subCategories.reduce((s, sub) => s + (sub.count || 0), 0));
        }
        return source;
    }, [source, type]);

    const handleCheck = (superCat: string, subCat: string, checked: boolean) => {
        if (type === 'sector') setSubSectorChecked(superCat, subCat, checked);
        else setSubCategoryChecked(superCat, subCat, checked);
    };

    return (
        <div className="space-y-4">
             {type === 'category' && (
                <div className="mb-2 pb-2 border-b border-gray-100">
                    <label className={`flex items-center space-x-3 p-2 rounded-md ${showProceduralAdminNews ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-50 cursor-pointer'}`}>
                        <input
                            type="checkbox"
                            className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                            checked={isSelectAllCategoriesActive}
                            onChange={(e) => toggleSelectAllCategories(e.target.checked)}
                            disabled={showProceduralAdminNews}
                        />
                        <span className="text-sm font-semibold">Select All Categories</span>
                    </label>
                </div>
            )}
            {sortedSource.map(superCat => (
                <div key={superCat.name}>
                    <h5 className="font-semibold text-sm mb-2">{superCat.name}</h5>
                    <div className="space-y-1 pl-1">
                        {superCat.subCategories.map(subCat => (
                             <label key={subCat.value} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 cursor-pointer">
                                <div className="flex items-center space-x-3">
                                    <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                                        checked={subCat.checked || false}
                                        onChange={(e) => handleCheck(superCat.name, subCat.name, e.target.checked)}
                                        disabled={type === 'category' && showProceduralAdminNews}
                                    />
                                    <span className="text-sm">{subCat.name}</span>
                                </div>
                                {subCat.count > 0 && <span className="text-xs font-medium bg-gray-200 text-gray-700 rounded-full h-5 flex items-center justify-center px-2 min-w-[20px]">{subCat.count}</span>}
                            </label>
                        ))}
                    </div>
                </div>
            ))}
             {type === 'category' && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                    <label className="flex items-center justify-between space-x-2 text-sm text-gray-700 hover:bg-gray-100 p-1.5 rounded-md cursor-pointer">
                        <span>Show Procedural/Admin News</span>
                        <input type="checkbox" className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                            checked={showProceduralAdminNews}
                            onChange={(e) => setShowProceduralAdminNews(e.target.checked)}
                        />
                    </label>
                </div>
            )}
        </div>
    );
};

const SalesGrowthFilterContent = () => {
    const {
        selectedSalesGrowthFilters,
        setSelectedSalesGrowthFilters,
        manualSalesGrowthMin,
        setManualSalesGrowthMin,
        manualSalesGrowthMax,
        setManualSalesGrowthMax,
        applyManualSalesGrowthFilter,
        clearManualSalesGrowthFilter,
        appliedManualSalesGrowthFilter,
    } = useAppContext();

    const handleCheckboxChange = (option: GrowthRange) => {
        setSelectedSalesGrowthFilters(prev => {
            const isSelected = prev.some(p => p.label === option.label);
            if (isSelected) {
                return prev.filter(p => p.label !== option.label);
            } else {
                return [...prev, option];
            }
        });
    };

    const hasManualFilter = appliedManualSalesGrowthFilter !== null;

    return (
        <div className="space-y-1">
            {GrowthFilterOptions.map((option) => (
                <label key={option.label} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center space-x-3">
                        <input
                            type="checkbox"
                            className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                            checked={!hasManualFilter && selectedSalesGrowthFilters.some(p => p.label === option.label)}
                            onChange={() => handleCheckboxChange(option)}
                            disabled={hasManualFilter}
                        />
                        <span className="text-sm">{option.label}</span>
                    </div>
                </label>
            ))}
            <div className="pt-3 mt-2 border-t border-gray-200">
                <label className="text-xs font-medium text-gray-500">Enter Range (%)</label>
                <div className="flex items-center space-x-1.5 mt-1">
                    <input
                        type="number"
                        placeholder="Min"
                        value={manualSalesGrowthMin}
                        onChange={e => setManualSalesGrowthMin(e.target.value)}
                        className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                        type="number"
                        placeholder="Max"
                        value={manualSalesGrowthMax}
                        onChange={e => setManualSalesGrowthMax(e.target.value)}
                        className="w-full text-xs p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <button
                        onClick={applyManualSalesGrowthFilter}
                        className="p-2 rounded-md border border-gray-300 bg-white"
                        disabled={!manualSalesGrowthMin && !manualSalesGrowthMax}
                        aria-label="Apply manual sales growth filter"
                    >
                        <IconChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
                </div>
                {hasManualFilter && (
                    <button onClick={clearManualSalesGrowthFilter} className="text-xs text-blue-600 hover:underline mt-1.5">
                        Clear
                    </button>
                )}
            </div>
        </div>
    );
};

const ProfitGrowthFilterContent = () => {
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

    return (
        <div className="space-y-1">
            {GrowthFilterOptions.map((option) => (
                <label key={option.label} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 cursor-pointer">
                    <div className="flex items-center space-x-3">
                        <input
                            type="checkbox"
                            className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0"
                            checked={!hasManualFilter && selectedProfitGrowthFilters.some(p => p.label === option.label)}
                            onChange={() => handleCheckboxChange(option)}
                            disabled={hasManualFilter}
                        />
                        <span className="text-sm">{option.label}</span>
                    </div>
                </label>
            ))}
            <div className="pt-3 mt-2 border-t border-gray-200">
                <label className="text-xs font-medium text-gray-500">Enter Range (%)</label>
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
                        className="p-2 rounded-md border border-gray-300 bg-white"
                        disabled={!manualProfitGrowthMin && !manualProfitGrowthMax}
                        aria-label="Apply manual profit growth filter"
                    >
                        <IconChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
                </div>
                {hasManualFilter && (
                    <button onClick={clearManualProfitGrowthFilter} className="text-xs text-blue-600 hover:underline mt-1.5">
                        Clear
                    </button>
                )}
            </div>
        </div>
    );
};

interface MobileFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileFilterSheet: React.FC<MobileFilterSheetProps> = ({ isOpen, onClose }) => {
    const { resetAllFilters, visibleFilters } = useAppContext();
    const [activeFilter, setActiveFilter] = useState('');

    const filterPanes = useMemo(() => {
        const paneMap: Record<FilterKey, string> = {
            date: 'Date Range',
            company: 'Company',
            watchlist: 'Watchlists',
            marketCap: 'Market Cap',
            sector: 'Sector',
            category: 'Category',
            sentiment: 'Sentiment',
            salesGrowth: 'Sales Growth %',
            profitGrowth: 'Profit Growth %',
        };
        return visibleFilters.map(key => ({ id: paneMap[key], label: paneMap[key] }));
    }, [visibleFilters]);

    useEffect(() => {
        if (filterPanes.length > 0 && !filterPanes.some(p => p.id === activeFilter)) {
            setActiveFilter(filterPanes[0].id);
        }
    }, [filterPanes, activeFilter]);

    const renderRightPaneContent = () => {
        switch (activeFilter) {
            case 'Date Range': return <DateRangeFilterContent />;
            case 'Watchlists': return <WatchlistFilterContent />;
            case 'Company': return <CompanySearchFilterContent />;
            case 'Sentiment': return <SentimentFilterContent />;
            case 'Market Cap': return <MarketCapFilterContent />;
            case 'Sector': return <SectorCategoryFilterContent type="sector" />;
            case 'Category': return <SectorCategoryFilterContent type="category" />;
            case 'Sales Growth %': return <SalesGrowthFilterContent />;
            case 'Profit Growth %': return <ProfitGrowthFilterContent />;
            default: return null;
        }
    };
    
    return (
        <div className={`lg:hidden fixed inset-0 z-50 bg-white transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex-shrink-0 flex items-center justify-between p-4 border-b">
                    <h2 className="text-lg font-semibold">Filters</h2>
                    <button onClick={onClose} className="p-1"><IconX className="w-6 h-6" /></button>
                </div>
                
                {/* Body */}
                <div className="flex-grow flex min-h-0">
                    {/* Left Pane */}
                    <div className="w-1/3 flex-shrink-0 border-r bg-gray-50 overflow-y-auto">
                        <ul>
                            {filterPanes.map(pane => (
                                <li key={pane.id}>
                                    <button onClick={() => setActiveFilter(pane.label)} className={`w-full text-left text-sm p-4 flex justify-between items-center ${activeFilter === pane.label ? 'bg-white text-gray-900 font-semibold' : 'text-gray-600 hover:bg-gray-100'}`}>
                                        {pane.label}
                                        <IconChevronRight className="w-4 h-4" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {/* Right Pane */}
                    <div className="flex-1 flex flex-col min-h-0">
                        <div className="flex-shrink-0 p-4 border-b">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xs font-semibold text-gray-500 uppercase">Active Filters</h3>
                                <button onClick={resetAllFilters} className="text-xs text-gray-600 hover:text-gray-900 font-medium bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-md transition-colors">Reset All</button>
                            </div>
                             <div className="mt-2"><ActiveFiltersDisplay /></div>
                        </div>
                        <div className="flex-grow p-4 overflow-y-auto">
                            <h4 className="text-sm font-semibold uppercase text-gray-800 mb-3">{activeFilter}</h4>
                            {renderRightPaneContent()}
                        </div>
                    </div>
                </div>
                
                {/* Footer */}
                <div className="flex-shrink-0 p-4 border-t bg-white">
                    <div className="flex space-x-3">
                        <button
                            onClick={resetAllFilters}
                            className="w-1/2 bg-gray-200 text-gray-800 font-semibold py-2.5 rounded-lg text-sm transition-colors hover:bg-gray-300"
                        >
                            Clear all
                        </button>
                        <button
                            onClick={onClose}
                            className="w-1/2 bg-gray-800 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors hover:bg-gray-900"
                        >
                            Apply
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MobileFilterSheet;