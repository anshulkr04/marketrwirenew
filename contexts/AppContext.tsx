
import React, { createContext, useState, useContext, ReactNode, useCallback, useMemo } from 'react';
import { User, PageName, Watchlist, Company, Investor, FilterCategory, Sentiment, SavedItem, AnnouncementItem, FinancialResult, LargeDeal, SavedItemType, SavedItemContent, MarketCapRange, GrowthRange, AnyItem, ConcallTranscript, InvestorPresentation, AnnualReport, CorporateActionItem } from '../types';
import { FilterCategoriesData as initialFilterCategoriesData, SectorFilterData as initialSectorFilterData, MarketCapFilterOptions, GrowthFilterOptions, RoutesPath, TABS_CONFIG_MARKET_FEED, TABS_CONFIG_SMART_MONEY } from '../constants'; 
import { mockCompanies, mockInvestors, mockWatchlists as initialMockWatchlists, mockSavedItems, mockAnnouncements, mockFinancialResults, rawMockAnnouncements, mockConcallTranscripts, mockInvestorPresentations, mockAnnualReports, mockLargeDeals, mockCorporateActionItems } from '../services/mockData';
import { useLocation, useSearchParams } from 'react-router-dom';


interface ActiveFilter {
    type: string;
    value: any;
    label: string;
    id: string;
    isExclusion?: boolean;
}

export type FilterKey = 'date' | 'company' | 'watchlist' | 'marketCap' | 'sector' | 'category' | 'sentiment' | 'salesGrowth' | 'profitGrowth';

interface AppContextType {
  currentUser: User | null;
  currentPage: PageName;
  setCurrentPage: (page: PageName) => void;
  watchlists: Watchlist[];
  setWatchlists: React.Dispatch<React.SetStateAction<Watchlist[]>>;
  companies: Company[];
  investors: Investor[];
  followedInvestorIds: Set<number>;
  setInvestors: React.Dispatch<React.SetStateAction<Investor[]>>; // To update master list
  toggleFollowInvestor: (investorId: number) => void;
  
  // Filter states
  selectedWatchlistFilters: number[]; // Stores IDs of watchlists selected in sidebar for filtering feeds
  setSelectedWatchlistFilters: React.Dispatch<React.SetStateAction<number[]>>;
  selectedSentimentFilters: Sentiment[];
  setSelectedSentimentFilters: React.Dispatch<React.SetStateAction<Sentiment[]>>;
  sentimentCounts: { [key in Sentiment]: number };
  
  categoryFilters: FilterCategory[];
  showProceduralAdminNews: boolean;
  setShowProceduralAdminNews: (show: boolean) => void; 
  
  isSelectAllCategoriesActive: boolean; 
  toggleSelectAllCategories: (selectAll: boolean) => void;
  setSubCategoryChecked: (superCategoryName: string, subCategoryName: string, isChecked: boolean) => void;
  removeCategoryFilterPill: (categoryNameToToggle: string, isCurrentlyAnExclusionPill: boolean) => void;

  selectedMarketCapFilters: MarketCapRange[];
  setSelectedMarketCapFilters: (updater: React.SetStateAction<MarketCapRange[]>) => void;
  marketCapCounts: { [label: string]: number };

  sectorFilters: FilterCategory[];
  setSubSectorChecked: (superCategoryName: string, subSectorName: string, isChecked: boolean) => void;

  // Company Search Filter
  selectedCompanyFilters: Company[];
  setSelectedCompanyFilters: React.Dispatch<React.SetStateAction<Company[]>>;

  // Manual filter states
  manualMarketCapMin: string;
  setManualMarketCapMin: React.Dispatch<React.SetStateAction<string>>;
  manualMarketCapMax: string;
  setManualMarketCapMax: React.Dispatch<React.SetStateAction<string>>;
  appliedManualMarketCapFilter: { min: number | null; max: number | null } | null;
  applyManualMarketCapFilter: () => void;
  clearManualMarketCapFilter: () => void;

  selectedSalesGrowthFilters: GrowthRange[];
  setSelectedSalesGrowthFilters: (updater: React.SetStateAction<GrowthRange[]>) => void;
  manualSalesGrowthMin: string;
  setManualSalesGrowthMin: React.Dispatch<React.SetStateAction<string>>;
  manualSalesGrowthMax: string;
  setManualSalesGrowthMax: React.Dispatch<React.SetStateAction<string>>;
  appliedManualSalesGrowthFilter: { min: number | null; max: number | null } | null;
  applyManualSalesGrowthFilter: () => void;
  clearManualSalesGrowthFilter: () => void;
  
  selectedProfitGrowthFilters: GrowthRange[];
  setSelectedProfitGrowthFilters: (updater: React.SetStateAction<GrowthRange[]>) => void;
  manualProfitGrowthMin: string;
  setManualProfitGrowthMin: React.Dispatch<React.SetStateAction<string>>;
  manualProfitGrowthMax: string;
  setManualProfitGrowthMax: React.Dispatch<React.SetStateAction<string>>;
  appliedManualProfitGrowthFilter: { min: number | null; max: number | null } | null;
  applyManualProfitGrowthFilter: () => void;
  clearManualProfitGrowthFilter: () => void;

  // Date Filter states
  activeDateFilter: 'today' | '7days' | 'custom';
  setActiveDateFilter: (filter: 'today' | '7days' | 'custom') => void;
  customStartDate: string;
  setCustomStartDate: (date: string) => void;
  customEndDate: string;
  setCustomEndDate: (date: string) => void;
  dateRangeError: string;

  resetAllFilters: () => void;

  // Sidebar visibility
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  isMobileFilterOpen: boolean;
  toggleMobileFilter: () => void;
  isDesktopSearchOpen: boolean;
  toggleDesktopSearch: () => void;

  // Saved Items Management
  savedItemsData: ReadonlyMap<number, SavedItem>;
  isItemSaved: (originalItemId: number, itemType: SavedItemType) => boolean;
  getSavedItemDetails: (originalItemId: number, itemType: SavedItemType) => SavedItem | undefined;
  saveItem: (itemToSave: SavedItemContent, itemType: SavedItemType, notes?: string) => void;
  unsaveItem: (originalItemId: number, itemType: SavedItemType) => void;
  updateItemNote: (originalItemId: number, itemType: SavedItemType, newNotes: string) => void;
  getItemNotes: (originalItemId: number, itemType: SavedItemType) => string | undefined;

  // Data source for filtering and counts
  setDataSourceForCounts: (data: AnyItem[]) => void;
  filteredItems: AnyItem[]; // The result of applying all filters
  marketDataTabCounts: { [key: string]: number };

  // Derived state for UI
  isFilterAvailable: boolean;
  visibleFilters: FilterKey[];
  activeFiltersForDisplay: ActiveFilter[];
  activeFilterCount: number;

  // Announcement read state
  readAnnouncementIds: ReadonlySet<number>;
  markAnnouncementAsRead: (id: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const calculateGrowth = (current?: number, previous?: number): number | null => {
    if (current === undefined || previous === undefined || previous === null || current === null || previous === 0) {
        return null;
    }
    return ((current - previous) / Math.abs(previous)) * 100;
};

const getFinancialsForPeriod = (company_id: number, period: string): FinancialResult | undefined => {
    return mockFinancialResults.find(fr => fr.company.id === company_id && fr.period === period);
};

const AppProviderContent: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser] = useState<User | null>({
    id: 1,
    email: 'utkarsh@example.com',
    full_name: 'Utkarsh',
    subscription_tier: 'premium',
  });
  const [currentPage, setCurrentPage] = useState<PageName>('dashboard');
  
  const [watchlists, setWatchlists] = useState<Watchlist[]>(initialMockWatchlists);
  const [companies] = useState<Company[]>(mockCompanies);
  const [investors, setInvestors] = useState<Investor[]>(mockInvestors);
  const [followedInvestorIds, setFollowedInvestorIds] = useState<Set<number>>(() => {
    return new Set(mockInvestors.filter((_, index) => index % 2 === 0).map(inv => inv.id));
  });

  const toggleFollowInvestor = useCallback((investorId: number) => {
    setFollowedInvestorIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(investorId)) {
        newSet.delete(investorId);
      } else {
        newSet.add(investorId);
      }
      return newSet;
    });
  }, []);

  const [selectedWatchlistFilters, setSelectedWatchlistFilters] = useState<number[]>([]);
  const [selectedSentimentFilters, setSelectedSentimentFilters] = useState<Sentiment[]>([]);
  const [selectedMarketCapFilters, _setSelectedMarketCapFilters] = useState<MarketCapRange[]>([]);
  
  const [categoryFilters, setCategoryFilters] = useState<FilterCategory[]>(() => 
    JSON.parse(JSON.stringify(initialFilterCategoriesData)).map((cat: FilterCategory) => ({
        ...cat,
        subCategories: cat.subCategories.map(sub => ({ ...sub, checked: false, count: 0 })),
        allChecked: false,
    }))
  );
  const [showProceduralAdminNews, setRawShowProceduralAdminNews] = useState<boolean>(false);
  const [isSelectAllCategoriesActive, setIsSelectAllCategoriesActive] = useState<boolean>(false);

  const [sectorFilters, setSectorFilters] = useState<FilterCategory[]>(() => 
    JSON.parse(JSON.stringify(initialSectorFilterData)).map((cat: FilterCategory) => ({
        ...cat,
        subCategories: cat.subCategories.map(sub => ({ ...sub, checked: false, count: 0 })),
        allChecked: false,
    }))
  );
  
  const [internalActiveDateFilter, setInternalActiveDateFilter] = useState<'today' | '7days' | 'custom'>('7days');
  const [customStartDate, setInternalCustomStartDate] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() - 6);
    return date.toISOString().split('T')[0];
  });
  const [customEndDate, setInternalCustomEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dateRangeError, setDateRangeError] = useState<string>('');
  
  // --- Manual filter states and handlers ---
  const [manualMarketCapMin, setManualMarketCapMin] = useState('');
  const [manualMarketCapMax, setManualMarketCapMax] = useState('');
  const [appliedManualMarketCapFilter, setAppliedManualMarketCapFilter] = useState<{min: number | null, max: number | null} | null>(null);

  const [selectedCompanyFilters, setSelectedCompanyFilters] = useState<Company[]>([]);

  const clearManualMarketCapFilter = useCallback(() => {
    setManualMarketCapMin('');
    setManualMarketCapMax('');
    setAppliedManualMarketCapFilter(null);
  }, []);

  const applyManualMarketCapFilter = useCallback(() => {
    let min = manualMarketCapMin === '' ? null : parseFloat(manualMarketCapMin);
    let max = manualMarketCapMax === '' ? null : parseFloat(manualMarketCapMax);
    if (min !== null && max !== null && min > max) {
      [min, max] = [max, min];
    }
    if ((min !== null && !isNaN(min)) || (max !== null && !isNaN(max))) {
        setAppliedManualMarketCapFilter({ min, max });
        _setSelectedMarketCapFilters([]);
    }
  }, [manualMarketCapMin, manualMarketCapMax]);

  const setSelectedMarketCapFilters = useCallback((updater: React.SetStateAction<MarketCapRange[]>) => {
    _setSelectedMarketCapFilters(updater);
    clearManualMarketCapFilter();
  }, [clearManualMarketCapFilter]);

  const [selectedSalesGrowthFilters, _setSelectedSalesGrowthFilters] = useState<GrowthRange[]>([]);
  const [manualSalesGrowthMin, setManualSalesGrowthMin] = useState('');
  const [manualSalesGrowthMax, setManualSalesGrowthMax] = useState('');
  const [appliedManualSalesGrowthFilter, setAppliedManualSalesGrowthFilter] = useState<{min: number | null, max: number | null} | null>(null);

  const clearManualSalesGrowthFilter = useCallback(() => {
    setManualSalesGrowthMin('');
    setManualSalesGrowthMax('');
    setAppliedManualSalesGrowthFilter(null);
  }, []);

  const applyManualSalesGrowthFilter = useCallback(() => {
    let min = manualSalesGrowthMin === '' ? null : parseFloat(manualSalesGrowthMin);
    let max = manualSalesGrowthMax === '' ? null : parseFloat(manualSalesGrowthMax);
    if (min !== null && max !== null && min > max) {
      [min, max] = [max, min];
    }
    if ((min !== null && !isNaN(min)) || (max !== null && !isNaN(max))) {
        setAppliedManualSalesGrowthFilter({ min, max });
        _setSelectedSalesGrowthFilters([]);
    }
  }, [manualSalesGrowthMin, manualSalesGrowthMax]);

  const setSelectedSalesGrowthFilters = useCallback((updater: React.SetStateAction<GrowthRange[]>) => {
    _setSelectedSalesGrowthFilters(updater);
    clearManualSalesGrowthFilter();
  }, [clearManualSalesGrowthFilter]);

  const [selectedProfitGrowthFilters, _setSelectedProfitGrowthFilters] = useState<GrowthRange[]>([]);
  const [manualProfitGrowthMin, setManualProfitGrowthMin] = useState('');
  const [manualProfitGrowthMax, setManualProfitGrowthMax] = useState('');
  const [appliedManualProfitGrowthFilter, setAppliedManualProfitGrowthFilter] = useState<{min: number | null, max: number | null} | null>(null);

  const clearManualProfitGrowthFilter = useCallback(() => {
    setManualProfitGrowthMin('');
    setManualProfitGrowthMax('');
    setAppliedManualProfitGrowthFilter(null);
  }, []);

  const applyManualProfitGrowthFilter = useCallback(() => {
    let min = manualProfitGrowthMin === '' ? null : parseFloat(manualProfitGrowthMin);
    let max = manualProfitGrowthMax === '' ? null : parseFloat(manualProfitGrowthMax);
    if (min !== null && max !== null && min > max) {
      [min, max] = [max, min];
    }
    if ((min !== null && !isNaN(min)) || (max !== null && !isNaN(max))) {
        setAppliedManualProfitGrowthFilter({ min, max });
        _setSelectedProfitGrowthFilters([]);
    }
  }, [manualProfitGrowthMin, manualProfitGrowthMax]);

  const setSelectedProfitGrowthFilters = useCallback((updater: React.SetStateAction<GrowthRange[]>) => {
    _setSelectedProfitGrowthFilters(updater);
    clearManualProfitGrowthFilter();
  }, [clearManualProfitGrowthFilter]);

  // --- End of manual filter states ---

  const setActiveDateFilter = useCallback((filter: 'today' | '7days' | 'custom') => {
    setInternalActiveDateFilter(filter);
    if (filter !== 'custom') {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        if (filter === 'today') {
            setInternalCustomStartDate(todayStr);
            setInternalCustomEndDate(todayStr);
        } else if (filter === '7days') {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(today.getDate() - 6);
            setInternalCustomStartDate(sevenDaysAgo.toISOString().split('T')[0]);
            setInternalCustomEndDate(todayStr);
        }
    }
  }, []);

  const setCustomStartDate = useCallback((date: string) => {
    setInternalCustomStartDate(date);
    setInternalActiveDateFilter('custom');
  }, []);

  const setCustomEndDate = useCallback((date: string) => {
    setInternalCustomEndDate(date);
    setInternalActiveDateFilter('custom');
  }, []);

  React.useEffect(() => {
    if (customStartDate && customEndDate) { 
        const start = new Date(customStartDate);
        const end = new Date(customEndDate);
        if (start > end) {
            setDateRangeError('Start date cannot be after end date.');
            return;
        }
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) +1; 
        if (diffDays > 365) {
            setDateRangeError('Date range cannot exceed 365 days.');
        } else {
            setDateRangeError('');
        }
    } else {
        setDateRangeError('');
    }
  }, [customStartDate, customEndDate]);

  const [dataSourceForCounts, setDataSourceForCounts] = useState<AnyItem[]>([]);

  const getItemMetadata = useCallback((item: AnyItem) => {
    const content = (item as any).content || item;
    let company: Company | undefined = content.company;
    let date: string | undefined = undefined;
    let category_value: string | undefined = undefined;
    let ai_sentiment: Sentiment | undefined = undefined;
    let sales_yoy = (item as any).sales_yoy ?? null;
    let pat_yoy = (item as any).pat_yoy ?? null;

    if (content.published_at) date = content.published_at;
    else if (content.deal_date) date = content.deal_date;
    else if (content.announcement?.published_at) date = content.announcement.published_at;
    else if (content.date) date = content.date;

    if(content.category_value) category_value = content.category_value;
    if(content.ai_sentiment) ai_sentiment = content.ai_sentiment;

    // Fallback calculation if not pre-augmented
    if (sales_yoy === null) {
        if ('sales_current' in content && 'sales_previous_year_period' in content) {
            sales_yoy = calculateGrowth(content.sales_current, content.sales_previous_year_period);
        } else if ('sales_current_year' in content && 'sales_previous_year' in content) {
            sales_yoy = calculateGrowth(content.sales_current_year, content.sales_previous_year);
        }
    }
    if (pat_yoy === null) {
        if ('pat_current' in content && 'pat_previous_year_period' in content) {
            pat_yoy = calculateGrowth(content.pat_current, content.pat_previous_year_period);
        } else if ('pat_current_year' in content && 'pat_previous_year' in content) {
            pat_yoy = calculateGrowth(content.pat_current_year, content.pat_previous_year);
        }
    }

    return { company, date, category_value, ai_sentiment, sales_yoy, pat_yoy };
  }, []);
  
  const { filteredItems, watchlistCounts, sentimentCounts, marketCapCounts, sectorCounts, categoryCounts } = useMemo(() => {
    const newWatchlistCounts: { [id: number]: number } = {};
    watchlists.forEach(wl => newWatchlistCounts[wl.id] = 0);

    const newSentimentCounts: { [key in Sentiment]: number } = { [Sentiment.Positive]: 0, [Sentiment.Negative]: 0, [Sentiment.Neutral]: 0 };
    
    const newMarketCapCounts: { [label: string]: number } = {};
    MarketCapFilterOptions.forEach(option => newMarketCapCounts[option.label] = 0);

    const newSectorCounts: { [key: string]: number } = {};
    initialSectorFilterData.forEach(g => g.subCategories.forEach(s => newSectorCounts[s.value] = 0));
    
    const newCategoryCounts: { [key: string]: number } = {};
    initialFilterCategoriesData.forEach(g => g.subCategories.forEach(s => newCategoryCounts[s.value] = 0));

    const finalFilteredItems: AnyItem[] = [];

    if (!dataSourceForCounts || dataSourceForCounts.length === 0) {
        return { 
            filteredItems: [],
            watchlistCounts: {},
            sentimentCounts: { [Sentiment.Positive]: 0, [Sentiment.Negative]: 0, [Sentiment.Neutral]: 0 },
            marketCapCounts: {},
            sectorCounts: {},
            categoryCounts: {},
        };
    }

    const selectedWatchlistIds = new Set(selectedWatchlistFilters);
    const selectedSentimentValues = new Set(selectedSentimentFilters);
    const checkedCategoryValues = new Set<string>(categoryFilters.flatMap(sc => sc.subCategories.filter(sub => sub.checked).map(sub => sub.value)));
    const checkedSectorValues = new Set<string>(sectorFilters.flatMap(sc => sc.subCategories.filter(sub => sub.checked).map(sub => sub.value)));
    const selectedCompanyIds = new Set(selectedCompanyFilters.map(c => c.id));
    
    const filterStartDate = !dateRangeError ? new Date(customStartDate) : null;
    if (filterStartDate) filterStartDate.setHours(0, 0, 0, 0);
    const filterEndDate = !dateRangeError ? new Date(customEndDate) : null;
    if (filterEndDate) filterEndDate.setHours(23, 59, 59, 999);

    for (const item of dataSourceForCounts) {
        const meta = getItemMetadata(item);
        if (!meta.company) continue;

        const datePass = !filterStartDate || !meta.date || (new Date(meta.date) >= filterStartDate! && new Date(meta.date) <= filterEndDate!);
        const companyPass = selectedCompanyIds.size === 0 || selectedCompanyIds.has(meta.company.id);
        const watchlistPass = selectedWatchlistIds.size === 0 || watchlists.some(wl => selectedWatchlistIds.has(wl.id) && (
            (wl.companies.length > 0 && wl.companies.includes(meta.company!.id)) ||
            (wl.categories.length > 0 && meta.category_value && wl.categories.includes(meta.category_value))
        ));

        let categoryPass = true;
        if (showProceduralAdminNews) {
            categoryPass = meta.category_value === "PROCEDURAL_ADMIN";
        } else {
            categoryPass = meta.category_value !== "PROCEDURAL_ADMIN" && (checkedCategoryValues.size === 0 || (meta.category_value && checkedCategoryValues.has(meta.category_value)));
        }

        const sentimentPass = selectedSentimentValues.size === 0 || (meta.ai_sentiment && selectedSentimentValues.has(meta.ai_sentiment));

        let marketCapPass = true;
        if (appliedManualMarketCapFilter) {
            const { min, max } = appliedManualMarketCapFilter;
            const cap = meta.company.market_cap_cr;
            marketCapPass = cap !== undefined && cap !== null && (min === null || cap >= min) && (max === null || cap < max);
        } else if (selectedMarketCapFilters.length > 0) {
            const cap = meta.company.market_cap_cr;
            marketCapPass = cap !== undefined && cap !== null && selectedMarketCapFilters.some(range => (range.value.min === null || cap >= range.value.min) && (range.value.max === null || cap < range.value.max));
        }

        const sectorPass = checkedSectorValues.size === 0 || (meta.company.sector && checkedSectorValues.has(meta.company.sector));
        
        const salesGrowthPass = (() => {
            if (appliedManualSalesGrowthFilter) {
                const { min, max } = appliedManualSalesGrowthFilter;
                if (meta.sales_yoy === null) return false;
                return (min === null || meta.sales_yoy >= min) && (max === null || meta.sales_yoy < max);
            }
            if (selectedSalesGrowthFilters.length > 0) {
                if (meta.sales_yoy === null) return false;
                return selectedSalesGrowthFilters.some(range => (range.value.min === null || meta.sales_yoy! >= range.value.min) && (range.value.max === null || meta.sales_yoy! < range.value.max));
            }
            return true;
        })();
        
        const profitGrowthPass = (() => {
            if (appliedManualProfitGrowthFilter) {
                const { min, max } = appliedManualProfitGrowthFilter;
                if (meta.pat_yoy === null) return false;
                return (min === null || meta.pat_yoy >= min) && (max === null || meta.pat_yoy < max);
            }
            if (selectedProfitGrowthFilters.length > 0) {
                if (meta.pat_yoy === null) return false;
                return selectedProfitGrowthFilters.some(range => (range.value.min === null || meta.pat_yoy! >= range.value.min) && (range.value.max === null || meta.pat_yoy! < range.value.max));
            }
            return true;
        })();

        // --- COUNTING LOGIC ---
        // Watchlist counts: affected by all filters EXCEPT watchlist filters
        if (datePass && companyPass && categoryPass && sentimentPass && marketCapPass && sectorPass && salesGrowthPass && profitGrowthPass) {
             watchlists.forEach(wl => {
                const companyMatch = wl.companies.length > 0 && wl.companies.includes(meta.company!.id);
                const categoryMatch = wl.categories.length > 0 && meta.category_value && wl.categories.includes(meta.category_value);
                const match = (wl.companies.length > 0 && wl.categories.length > 0 && companyMatch && categoryMatch) ||
                              (wl.companies.length > 0 && wl.categories.length === 0 && companyMatch) ||
                              (wl.companies.length === 0 && wl.categories.length > 0 && categoryMatch);
                if (match) newWatchlistCounts[wl.id] = (newWatchlistCounts[wl.id] || 0) + 1;
            });
        }
        // Sentiment counts: affected by all filters EXCEPT sentiment filters
        if (datePass && companyPass && categoryPass && watchlistPass && marketCapPass && sectorPass && salesGrowthPass && profitGrowthPass) {
            if (meta.ai_sentiment && newSentimentCounts[meta.ai_sentiment] !== undefined) newSentimentCounts[meta.ai_sentiment]++;
        }
        // Market Cap counts: affected by all filters EXCEPT market cap filters
        if (datePass && companyPass && categoryPass && watchlistPass && sentimentPass && sectorPass && salesGrowthPass && profitGrowthPass) {
            const marketCap = meta.company.market_cap_cr;
            if (marketCap !== undefined && marketCap !== null) {
                for (const option of MarketCapFilterOptions) {
                    const { min, max } = option.value;
                    if ((min === null || marketCap >= min) && (max === null || marketCap < max)) {
                        newMarketCapCounts[option.label]++;
                        break;
                    }
                }
            }
        }
        // Sector counts: affected by all filters EXCEPT sector filters
        if (datePass && companyPass && categoryPass && watchlistPass && sentimentPass && marketCapPass && salesGrowthPass && profitGrowthPass) {
            if (meta.company.sector && newSectorCounts[meta.company.sector] !== undefined) newSectorCounts[meta.company.sector]++;
        }
        // Category counts: affected by all filters EXCEPT category filters
        if (datePass && companyPass && watchlistPass && sentimentPass && marketCapPass && sectorPass && salesGrowthPass && profitGrowthPass) {
            if (!showProceduralAdminNews && meta.category_value && meta.category_value !== 'PROCEDURAL_ADMIN' && newCategoryCounts[meta.category_value] !== undefined) {
                newCategoryCounts[meta.category_value]++;
            }
        }

        // --- FINAL LIST ---
        if (datePass && companyPass && categoryPass && watchlistPass && sentimentPass && marketCapPass && sectorPass && salesGrowthPass && profitGrowthPass) {
            finalFilteredItems.push(item);
        }
    }
    
    return { 
        filteredItems: finalFilteredItems,
        watchlistCounts: newWatchlistCounts,
        sentimentCounts: newSentimentCounts,
        marketCapCounts: newMarketCapCounts,
        sectorCounts: newSectorCounts,
        categoryCounts: newCategoryCounts,
    };
  }, [
      dataSourceForCounts, watchlists, selectedWatchlistFilters, selectedSentimentFilters,
      categoryFilters, showProceduralAdminNews, selectedMarketCapFilters, appliedManualMarketCapFilter,
      sectorFilters, customStartDate, customEndDate, dateRangeError, selectedCompanyFilters, getItemMetadata,
      appliedManualSalesGrowthFilter, selectedSalesGrowthFilters, appliedManualProfitGrowthFilter, selectedProfitGrowthFilters
  ]);

  const displayWatchlists = useMemo(() => {
    return watchlists.map(wl => ({
        ...wl,
        count: watchlistCounts[wl.id] || 0
    }));
  }, [watchlists, watchlistCounts]);

  const dynamicCategoryFilters = useMemo(() => {
    return categoryFilters.map(cat => ({
        ...cat,
        subCategories: cat.subCategories.map(sub => ({ ...sub, count: categoryCounts[sub.value] || 0 })),
    }));
  }, [categoryFilters, categoryCounts]);

  const dynamicSectorFilters = useMemo(() => {
    return sectorFilters.map(cat => ({
        ...cat,
        subCategories: cat.subCategories.map(sub => ({ ...sub, count: sectorCounts[sub.value] || 0 })),
    }));
  }, [sectorFilters, sectorCounts]);


  const reEvaluateSelectAllCategories = useCallback((currentFilters: FilterCategory[]) => {
    const allSubCategoriesChecked = currentFilters.every(sc => 
        sc.subCategories.every(sub => sub.checked)
    );
    setIsSelectAllCategoriesActive(allSubCategoriesChecked);
  }, []);

  const toggleSelectAllCategories = useCallback((selectAll: boolean) => {
    setIsSelectAllCategoriesActive(selectAll);
    setCategoryFilters(prev => 
      prev.map(sc => ({
        ...sc,
        subCategories: sc.subCategories.map(sub => ({
          ...sub,
          checked: selectAll
        })),
        allChecked: selectAll 
      }))
    );
    if (selectAll) {
      setRawShowProceduralAdminNews(false); 
    }
  }, []);

  const setSubCategoryChecked = useCallback((superCategoryName: string, subCategoryName: string, isChecked: boolean) => {
    setCategoryFilters(prevFilters => {
      const newFilters = prevFilters.map(sc => {
        if (sc.name === superCategoryName) {
          const newSubCategories = sc.subCategories.map(sub =>
            sub.name === subCategoryName ? { ...sub, checked: isChecked } : sub
          );
          const allSubInSuperChecked = newSubCategories.every(sub => sub.checked);
          return {
            ...sc,
            subCategories: newSubCategories,
            allChecked: allSubInSuperChecked,
          };
        }
        return sc;
      });

      const allSubCategoriesGloballyChecked = newFilters.every(sc => 
        sc.subCategories.every(sub => sub.checked)
      );
      
      if (isChecked) { 
        setIsSelectAllCategoriesActive(allSubCategoriesGloballyChecked);
      } else { 
        setIsSelectAllCategoriesActive(false); 
      }
      
      if (isChecked && showProceduralAdminNews) {
        setRawShowProceduralAdminNews(false); 
      }
      
      return newFilters;
    });
  }, [showProceduralAdminNews]);
  
  const setSubSectorChecked = useCallback((superCategoryName: string, subSectorName: string, isChecked: boolean) => {
    setSectorFilters(prevFilters => {
      const newFilters = prevFilters.map(sc => {
        if (sc.name === superCategoryName) {
          const newSubCategories = sc.subCategories.map(sub =>
            sub.name === subSectorName ? { ...sub, checked: isChecked } : sub
          );
          const allSubInSuperChecked = newSubCategories.every(sub => sub.checked);
          return {
            ...sc,
            subCategories: newSubCategories,
            allChecked: allSubInSuperChecked,
          };
        }
        return sc;
      });
      return newFilters;
    });
  }, []);

  const setShowProceduralAdminNews = useCallback((show: boolean) => {
    setRawShowProceduralAdminNews(show);
    if (show) {
      setIsSelectAllCategoriesActive(false);
      setCategoryFilters(prev => 
        prev.map(sc => ({
          ...sc,
          subCategories: sc.subCategories.map(sub => ({
            ...sub,
            checked: false 
          })),
          allChecked: false
        }))
      );
    }
  }, []);

  const removeCategoryFilterPill = useCallback((categoryNameToToggle: string, isCurrentlyAnExclusionPill: boolean) => {
    setCategoryFilters(prevFilters => {
        const newFilters = prevFilters.map(sc => ({
            ...sc,
            subCategories: sc.subCategories.map(sub => {
                if (sub.name === categoryNameToToggle) {
                    return { ...sub, checked: isCurrentlyAnExclusionPill };
                }
                return sub;
            }),
        }));

        const allSubCategoriesGloballyChecked = newFilters.every(sc =>
            sc.subCategories.every(sub => sub.checked)
        );
        setIsSelectAllCategoriesActive(allSubCategoriesGloballyChecked);

        return newFilters.map(sc => ({
            ...sc,
            allChecked: sc.subCategories.every(sub => sub.checked)
        }));
    });
  }, []);


  const [savedItemsData, setSavedItemsData] = useState<Map<number, SavedItem>>(() => {
    const initialMap = new Map<number, SavedItem>();
    mockSavedItems.forEach(item => {
      initialMap.set(item.id, item);
    });
    return initialMap;
  });

  const findSavedItem = (originalItemId: number, itemType: SavedItemType): SavedItem | undefined => {
    for (const savedItem of savedItemsData.values()) {
        if (savedItem.item_type === itemType) {
            if (itemType === 'ANNOUNCEMENT' && savedItem.related_announcement_id === originalItemId) return savedItem;
            if ((itemType === 'FINANCIAL_RESULT' || itemType === 'CONCALL_TRANSCRIPT' || itemType === 'INVESTOR_PRESENTATION' || itemType === 'ANNUAL_REPORT' || itemType === 'CORPORATE_ACTION') && savedItem.related_market_data_id === originalItemId) return savedItem;
            if (itemType === 'LARGE_DEAL' && savedItem.related_deal_id === originalItemId) return savedItem;
        }
    }
    return undefined;
  };

  const isItemSaved = useCallback((originalItemId: number, itemType: SavedItemType) => {
    return !!findSavedItem(originalItemId, itemType);
  }, [savedItemsData]);
  
  const getSavedItemDetails = useCallback((originalItemId: number, itemType: SavedItemType) => {
    return findSavedItem(originalItemId, itemType);
  }, [savedItemsData]);
  
  const getItemNotes = useCallback((originalItemId: number, itemType: SavedItemType) => {
    return findSavedItem(originalItemId, itemType)?.note;
  }, [savedItemsData]);


  const saveItem = useCallback((itemToSave: SavedItemContent, itemType: SavedItemType, notes?: string) => {
    const existing = findSavedItem(itemToSave.id, itemType);
    if(existing) return;

    const newId = Date.now();
    
    let eventDate = '';
    if ('published_at' in itemToSave) eventDate = itemToSave.published_at;
    else if ('deal_date' in itemToSave) eventDate = itemToSave.deal_date;
    else if ('announcement' in itemToSave) eventDate = itemToSave.announcement.published_at;
    else if ('date' in itemToSave) eventDate = itemToSave.date;

    const newSavedItem: SavedItem = {
      id: newId,
      user_id: 1, 
      item_type: itemType,
      related_announcement_id: itemType === 'ANNOUNCEMENT' ? itemToSave.id : undefined,
      related_market_data_id: ['FINANCIAL_RESULT', 'CONCALL_TRANSCRIPT', 'INVESTOR_PRESENTATION', 'ANNUAL_REPORT', 'CORPORATE_ACTION'].includes(itemType) ? itemToSave.id : undefined,
      related_deal_id: itemType === 'LARGE_DEAL' ? itemToSave.id : undefined,
      note: notes,
      saved_at: new Date().toISOString(),
      content: itemToSave,
      eventDate: eventDate,
    };
    
    setSavedItemsData(prevMap => {
        const newMap = new Map(prevMap);
        newMap.set(newId, newSavedItem);
        return newMap;
    });
  }, [savedItemsData]);

  const unsaveItem = useCallback((originalItemId: number, itemType: SavedItemType) => {
    const itemToRemove = findSavedItem(originalItemId, itemType);
    if (itemToRemove) {
      setSavedItemsData(prevMap => {
        const newMap = new Map(prevMap);
        newMap.delete(itemToRemove.id);
        return newMap;
      });
    }
  }, [savedItemsData]);

  const updateItemNote = useCallback((originalItemId: number, itemType: SavedItemType, newNotes: string) => {
      const itemToUpdate = findSavedItem(originalItemId, itemType);
      if (itemToUpdate) {
          setSavedItemsData(prevMap => {
              const newMap = new Map(prevMap);
              const updatedItem: SavedItem = {
                  ...itemToUpdate,
                  note: newNotes,
              };
              newMap.set(itemToUpdate.id, updatedItem);
              return newMap;
          });
      }
  }, [savedItemsData]);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const toggleMobileFilter = () => setIsMobileFilterOpen(prev => !prev);

  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const toggleDesktopSearch = () => setIsDesktopSearchOpen(prev => !prev);
  
  const [readAnnouncementIds, setReadAnnouncementIds] = useState<Set<number>>(new Set());
  const markAnnouncementAsRead = useCallback((id: number) => {
    setReadAnnouncementIds(prev => {
      if (prev.has(id)) return prev;
      const newSet = new Set(prev);
      newSet.add(id);
      return newSet;
    });
  }, []);

  const resetAllFilters = useCallback(() => {
    setSelectedWatchlistFilters([]);
    setSelectedSentimentFilters([]);
    _setSelectedMarketCapFilters([]);
    clearManualMarketCapFilter();
    _setSelectedSalesGrowthFilters([]);
    clearManualSalesGrowthFilter();
    _setSelectedProfitGrowthFilters([]);
    clearManualProfitGrowthFilter();
    setCategoryFilters(JSON.parse(JSON.stringify(initialFilterCategoriesData)).map((cat: FilterCategory) => ({
        ...cat,
        subCategories: cat.subCategories.map(sub => ({ ...sub, checked: false, count: 0 })),
        allChecked: false,
    })));
    setSectorFilters(JSON.parse(JSON.stringify(initialSectorFilterData)).map((cat: FilterCategory) => ({
        ...cat,
        subCategories: cat.subCategories.map(sub => ({ ...sub, checked: false, count: 0 })),
        allChecked: false,
    })));
    setSelectedCompanyFilters([]);
    setRawShowProceduralAdminNews(false);
    setIsSelectAllCategoriesActive(false); 
    setActiveDateFilter('7days');
  }, [setActiveDateFilter, clearManualMarketCapFilter, clearManualSalesGrowthFilter, clearManualProfitGrowthFilter]);

  // DERIVED STATE FOR UI
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const visibleFilters = useMemo(() => {
    const tab = searchParams.get('tab');
    const path = location.pathname;
    let filters: FilterKey[] = [];

    if (path === RoutesPath.MARKET_FEED) {
      const currentTab = tab || TABS_CONFIG_MARKET_FEED[0].key;
      switch (currentTab) {
        case 'announcements':
          filters = ['date', 'company', 'watchlist', 'marketCap', 'sector', 'category', 'sentiment'];
          break;
        case 'financial-results':
        case 'concall-transcripts':
        case 'investor-presentations':
        case 'annual-reports':
          filters = ['date', 'company', 'watchlist', 'marketCap', 'sector', 'salesGrowth', 'profitGrowth'];
          break;
        case 'bulk-block-deals':
        case 'insider-trades':
          filters = ['date', 'company', 'watchlist', 'marketCap', 'sector'];
          break;
        case 'corporate-actions':
          filters = ['company', 'watchlist'];
          break;
      }
    } else if (path === RoutesPath.SMART_MONEY) {
      const currentTab = tab || TABS_CONFIG_SMART_MONEY[0].key;
      switch (currentTab) {
        case 'announcements':
          filters = ['date', 'company', 'watchlist', 'marketCap', 'sector', 'category', 'sentiment'];
          break;
        case 'bulk-block-deals':
          filters = ['date', 'company', 'watchlist', 'marketCap', 'sector'];
          break;
      }
    } else if (path === RoutesPath.SAVED) {
      // No filters on the saved page, as requested.
      filters = [];
    } else if (path.startsWith(RoutesPath.INVESTOR_PROFILE_BASE + '/') && !path.endsWith(RoutesPath.SMART_MONEY)) {
      const currentTab = tab || 'Announcements';
      switch (currentTab) {
        case 'Announcements':
          filters = ['date', 'company', 'marketCap', 'sector', 'category', 'sentiment'];
          break;
        case 'Bulk & Block Deals':
          filters = ['date', 'company', 'marketCap', 'sector'];
          break;
      }
    } else if (path.startsWith(RoutesPath.COMPANY_PAGE_BASE + '/')) {
      const currentTab = tab || 'overview';
      switch (currentTab) {
        case 'announcements':
          filters = ['date', 'category', 'sentiment'];
          break;
        case 'bulk-block-deals':
        case 'insider-trades':
          filters = ['date'];
          break;
      }
    } else if (path.startsWith(RoutesPath.CATEGORY_PAGE_BASE + '/')) {
      filters = ['date', 'watchlist', 'marketCap', 'sector', 'sentiment'];
    }
    return filters;
  }, [location, searchParams]);
  
  const isFilterAvailable = useMemo(() => visibleFilters.length > 0, [visibleFilters]);

  const activeFiltersForDisplay = useMemo(() => {
    const filters: ActiveFilter[] = [];
    const formatRangeLabel = (min: number | null, max: number | null, unit: string = ''): string => {
        if (min !== null && max !== null) return `${min} - ${max}${unit}`;
        if (min !== null) return `> ${min}${unit}`;
        if (max !== null) return `< ${max}${unit}`;
        return '';
    };
    selectedCompanyFilters.forEach(company => filters.push({ type: 'company', value: company.id, label: company.company_name, id: `company_${company.id}` }));
    if (appliedManualMarketCapFilter) {
        const { min, max } = appliedManualMarketCapFilter;
        if (min !== null || max !== null) filters.push({ type: 'manualMarketCap', value: 'manual', label: `MCap: ${formatRangeLabel(min, max, ' Cr')}`, id: 'manual_mcap' });
    } else selectedMarketCapFilters.forEach(mc => filters.push({ type: 'marketCap', value: mc.label, label: `MCap: ${mc.label}`, id: `mc_${mc.label}` }));
    if (appliedManualSalesGrowthFilter) {
        const { min, max } = appliedManualSalesGrowthFilter;
        if (min !== null || max !== null) filters.push({ type: 'manualSalesGrowth', value: 'manual', label: `Sales: ${formatRangeLabel(min, max, '%')}`, id: 'manual_sales_growth' });
    } else selectedSalesGrowthFilters.forEach(sg => filters.push({ type: 'salesGrowth', value: sg.label, label: `Sales: ${sg.label}`, id: `sg_${sg.label}` }));
    if (appliedManualProfitGrowthFilter) {
        const { min, max } = appliedManualProfitGrowthFilter;
        if (min !== null || max !== null) filters.push({ type: 'manualProfitGrowth', value: 'manual', label: `Profit: ${formatRangeLabel(min, max, '%')}`, id: 'manual_profit_growth' });
    } else selectedProfitGrowthFilters.forEach(pg => filters.push({ type: 'profitGrowth', value: pg.label, label: `Profit: ${pg.label}`, id: `pg_${pg.label}` }));
    selectedWatchlistFilters.forEach(wlId => {
        const wl = watchlists.find(w => w.id === wlId);
        if (wl) filters.push({ type: 'watchlist', value: wlId, label: `WL: ${wl.name}`, id: `wl_${wlId}` });
    });
    const checkedSectors = sectorFilters.flatMap(g => g.subCategories).filter(s => s.checked).map(s => s.name);
    checkedSectors.forEach(sectorName => filters.push({ type: 'sector', value: sectorName, label: sectorName, id: `sector_${sectorName}` }));
    if (!showProceduralAdminNews) {
        if (!isSelectAllCategoriesActive) {
            const allSubCategoriesWithStates = categoryFilters.flatMap(sc => sc.subCategories.map(sub => ({ name: sub.name, value: sub.value, checked: sub.checked ?? false })));
            const checkedSubCategories = allSubCategoriesWithStates.filter(sub => sub.checked);
            const uncheckedSubCategories = allSubCategoriesWithStates.filter(sub => !sub.checked);
            const showExclusionPills = uncheckedSubCategories.length > 0 && uncheckedSubCategories.length <= 3 && checkedSubCategories.length > uncheckedSubCategories.length;
            if (showExclusionPills) uncheckedSubCategories.forEach(subCat => filters.push({ type: 'category', value: subCat.name, label: `Excluding: ${subCat.name}`, id: `cat_exclude_${subCat.value}`, isExclusion: true }));
            else if (checkedSubCategories.length > 0) checkedSubCategories.forEach(subCat => filters.push({ type: 'category', value: subCat.name, label: subCat.name, id: `cat_include_${subCat.value}`, isExclusion: false }));
        }
        selectedSentimentFilters.forEach(sentiment => filters.push({ type: 'sentiment', value: sentiment, label: sentiment.charAt(0) + sentiment.slice(1).toLowerCase(), id: `sent_${sentiment}` }));
    }
    return filters;
  }, [
      selectedWatchlistFilters, selectedSentimentFilters, categoryFilters, watchlists,
      showProceduralAdminNews, isSelectAllCategoriesActive, selectedMarketCapFilters, sectorFilters,
      appliedManualMarketCapFilter, selectedSalesGrowthFilters, appliedManualSalesGrowthFilter,
      selectedProfitGrowthFilters, appliedManualProfitGrowthFilter, selectedCompanyFilters
  ]);

  const activeFilterCount = useMemo(() => {
    return activeFiltersForDisplay.length + (showProceduralAdminNews ? 1 : 0);
  }, [activeFiltersForDisplay, showProceduralAdminNews]);

  const marketDataTabCounts = useMemo(() => {
    const getTabDate = (item: AnyItem, tabKey: string) => {
        switch (tabKey) {
            case 'announcements': return (item as AnnouncementItem).published_at;
            case 'financial-results': return (item as FinancialResult).announcement.published_at;
            case 'concall-transcripts': return (item as ConcallTranscript).date;
            case 'investor-presentations': return (item as InvestorPresentation).date;
            case 'annual-reports': return (item as AnnualReport).date;
            case 'bulk-block-deals':
            case 'insider-trades':
                return (item as LargeDeal).deal_date;
            case 'corporate-actions':
                return (item as CorporateActionItem).date;
            default: return new Date().toISOString();
        }
    }

    const allData = {
        'announcements': rawMockAnnouncements,
        'financial-results': mockFinancialResults.map(item => ({ ...item, sales_yoy: calculateGrowth(item.sales_current, item.sales_previous_year_period), pat_yoy: calculateGrowth(item.pat_current, item.pat_previous_year_period) })),
        'concall-transcripts': mockConcallTranscripts.map(item => { const financials = getFinancialsForPeriod(item.company_id, item.period); return { ...item, sales_yoy: financials ? calculateGrowth(financials.sales_current, financials.sales_previous_year_period) : null, pat_yoy: financials ? calculateGrowth(financials.pat_current, financials.pat_previous_year_period) : null } }),
        'investor-presentations': mockInvestorPresentations.map(item => { const financials = getFinancialsForPeriod(item.company_id, item.period); return { ...item, sales_yoy: financials ? calculateGrowth(financials.sales_current, financials.sales_previous_year_period) : null, pat_yoy: financials ? calculateGrowth(financials.pat_current, financials.pat_previous_year_period) : null } }),
        'annual-reports': mockAnnualReports.map(item => ({...item, sales_yoy: calculateGrowth(item.sales_current_year, item.sales_previous_year), pat_yoy: calculateGrowth(item.pat_current_year, item.pat_previous_year) })),
        'bulk-block-deals': mockLargeDeals.filter(d => d.deal_type === 'BULK' || d.deal_type === 'BLOCK'),
        'insider-trades': mockLargeDeals.filter(d => d.deal_type === 'INSIDER'),
        'corporate-actions': mockCorporateActionItems,
    };

    const counts: { [key: string]: number } = {};
    const growthTabs = ['financial-results', 'concall-transcripts', 'investor-presentations', 'annual-reports'];
    const categoryTabs = ['announcements'];

    for (const tab of TABS_CONFIG_MARKET_FEED) {
        let items = (allData as any)[tab.key];
        
        if (selectedWatchlistFilters.length > 0) {
            const companyIdsInWatchlists = new Set(watchlists.filter(wl => selectedWatchlistFilters.includes(wl.id)).flatMap(wl => wl.companies));
            const categoryValuesInWatchlists = new Set(watchlists.filter(wl => selectedWatchlistFilters.includes(wl.id)).flatMap(wl => wl.categories));
            items = items.filter((item: any) => {
                const companyMatch = 'company_id' in item && companyIdsInWatchlists.has(item.company_id);
                const categoryMatch = 'category_value' in item && categoryValuesInWatchlists.has(item.category_value);
                return companyMatch || categoryMatch;
            });
        }

        if (appliedManualMarketCapFilter) {
            const { min, max } = appliedManualMarketCapFilter;
            items = items.filter((item: any) => { const cap = item.company.market_cap_cr; return cap != null && (min === null || cap >= min) && (max === null || cap < max); });
        } else if (selectedMarketCapFilters.length > 0) {
            items = items.filter((item: any) => { const cap = item.company.market_cap_cr; return cap != null && selectedMarketCapFilters.some(r => (r.value.min === null || cap >= r.value.min) && (r.value.max === null || cap < r.value.max)); });
        }
        
        const checkedSectors = new Set(sectorFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
        if (checkedSectors.size > 0) items = items.filter((item: any) => item.company.sector && checkedSectors.has(item.company.sector));
        
        if (selectedCompanyFilters.length > 0) {
            const companyIds = new Set(selectedCompanyFilters.map(c => c.id));
            items = items.filter((item: any) => companyIds.has(item.company.id));
        }

        if (growthTabs.includes(tab.key)) {
            if (appliedManualSalesGrowthFilter) {
                const { min, max } = appliedManualSalesGrowthFilter;
                items = items.filter((item: any) => item.sales_yoy != null && (min === null || item.sales_yoy >= min) && (max === null || item.sales_yoy < max));
            } else if (selectedSalesGrowthFilters.length > 0) {
                items = items.filter((item: any) => item.sales_yoy != null && selectedSalesGrowthFilters.some(r => (r.value.min === null || item.sales_yoy >= r.value.min) && (r.value.max === null || item.sales_yoy < r.value.max)));
            }
            if (appliedManualProfitGrowthFilter) {
                const { min, max } = appliedManualProfitGrowthFilter;
                items = items.filter((item: any) => item.pat_yoy != null && (min === null || item.pat_yoy >= min) && (max === null || item.pat_yoy < max));
            } else if (selectedProfitGrowthFilters.length > 0) {
                items = items.filter((item: any) => item.pat_yoy != null && selectedProfitGrowthFilters.some(r => (r.value.min === null || item.pat_yoy >= r.value.min) && (r.value.max === null || item.pat_yoy < r.value.max)));
            }
        }
        
        if(categoryTabs.includes(tab.key)) {
            const checkedCategories = new Set(categoryFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
            if (checkedCategories.size > 0) {
                items = items.filter((item: any) => item.category_value && checkedCategories.has(item.category_value));
            }
        }
        
        if (!dateRangeError && tab.key !== 'corporate-actions') {
            const start = new Date(customStartDate); start.setHours(0, 0, 0, 0);
            const end = new Date(customEndDate); end.setHours(23, 59, 59, 999);
            items = items.filter((item: any) => { const date = new Date(getTabDate(item, tab.key)); return date >= start && date <= end; });
        }
        
        counts[tab.key] = items.length;
    }
    return counts;
  }, [watchlists, selectedWatchlistFilters, appliedManualMarketCapFilter, selectedMarketCapFilters, sectorFilters, selectedCompanyFilters, appliedManualSalesGrowthFilter, selectedSalesGrowthFilters, appliedManualProfitGrowthFilter, selectedProfitGrowthFilters, dateRangeError, customStartDate, customEndDate, categoryFilters]);


  return (
    <AppContext.Provider value={{ 
        currentUser, currentPage, setCurrentPage,
        watchlists: displayWatchlists, setWatchlists, companies, investors, setInvestors,
        followedInvestorIds, toggleFollowInvestor,
        selectedWatchlistFilters, setSelectedWatchlistFilters,
        selectedSentimentFilters, setSelectedSentimentFilters,
        sentimentCounts: sentimentCounts,
        categoryFilters: dynamicCategoryFilters,
        showProceduralAdminNews, setShowProceduralAdminNews, 
        isSelectAllCategoriesActive, toggleSelectAllCategories,
        setSubCategoryChecked, removeCategoryFilterPill,
        selectedMarketCapFilters, setSelectedMarketCapFilters,
        marketCapCounts: marketCapCounts,
        sectorFilters: dynamicSectorFilters, setSubSectorChecked,
        selectedCompanyFilters, setSelectedCompanyFilters,
        manualMarketCapMin, setManualMarketCapMin, manualMarketCapMax, setManualMarketCapMax,
        appliedManualMarketCapFilter, applyManualMarketCapFilter, clearManualMarketCapFilter,
        selectedSalesGrowthFilters, setSelectedSalesGrowthFilters,
        manualSalesGrowthMin, setManualSalesGrowthMin, manualSalesGrowthMax, setManualSalesGrowthMax,
        appliedManualSalesGrowthFilter, applyManualSalesGrowthFilter, clearManualSalesGrowthFilter,
        selectedProfitGrowthFilters, setSelectedProfitGrowthFilters,
        manualProfitGrowthMin, setManualProfitGrowthMin, manualProfitGrowthMax, setManualProfitGrowthMax,
        appliedManualProfitGrowthFilter, applyManualProfitGrowthFilter, clearManualProfitGrowthFilter,
        activeDateFilter: internalActiveDateFilter, setActiveDateFilter,
        customStartDate, setCustomStartDate, customEndDate, setCustomEndDate,
        dateRangeError, resetAllFilters,
        isSidebarOpen, toggleSidebar,
        isMobileFilterOpen, toggleMobileFilter,
        isDesktopSearchOpen, toggleDesktopSearch,
        savedItemsData, isItemSaved, getSavedItemDetails, saveItem, unsaveItem, updateItemNote, getItemNotes,
        setDataSourceForCounts,
        filteredItems,
        marketDataTabCounts,
        isFilterAvailable, visibleFilters, activeFiltersForDisplay, activeFilterCount,
        readAnnouncementIds,
        markAnnouncementAsRead,
      }}>
      {children}
    </AppContext.Provider>
  );
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // We need to wrap the context provider content in a component that has access to router hooks
  return <AppProviderContent>{children}</AppProviderContent>;
}

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
