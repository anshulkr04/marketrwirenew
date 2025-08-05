import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { 
    SavedItem, AnnouncementItem, FinancialResult, Sentiment, LargeDeal, 
    ConcallTranscript, InvestorPresentation, AnnualReport, CorporateActionItem, AnyItem, SavedItemType
} from '../types';
import { 
    IconBookmark, IconEdit, IconX, IconTrash, IconShare, IconDownload, RoutesPath, IconBookmarkFilled,
    IconChevronUp, IconChevronDown, IconSelector, IconLoader, IconCalendar, TABS_CONFIG_SAVED
} from '../constants';
import Button from '../components/ui/Button';
import { useAppContext } from '../contexts/AppContext';
import { Link, useSearchParams } from 'react-router-dom';
import DetailsSidePanel, { ItemDetailContent, Breadcrumbs } from '../components/ui/DetailsSidePanel';
import { mockFinancialResults } from '../services/mockData';
import { useSaveAction } from '../hooks/useSaveAction';
import AnnouncementCard from '../components/cards/AnnouncementCard';
import FinancialResultCard from '../components/cards/FinancialResultCard';
import AnnualReportCard from '../components/cards/AnnualReportCard';
import LargeDealCard from '../components/cards/LargeDealCard';
import CorporateActionCard from '../components/cards/CorporateActionCard';
import EmptyStateWithDateFilter from '../components/ui/EmptyStateWithDateFilter';
import EndOfFeed from '../components/ui/EndOfFeed';
import DetailViewPanel from '../components/ui/DetailViewPanel';
import { FilterCategoriesData } from '../constants';
import MasterDetailLayout from '../components/layout/MasterDetailLayout';


type SortConfig = { key: string | string[]; direction: 'ascending' | 'descending' } | null;

const ITEMS_PER_PAGE_DESKTOP = 20;
const ITEMS_PER_PAGE_MOBILE = 15;

// --- Helper Functions ---
const getNestedValue = (obj: any, path: string | string[]): any => {
    if (typeof path === 'string') path = path.split('.');
    return path.reduce((acc, part) => acc && acc[part], obj);
};

const formatDateTimestamp = (isoDateString?: string, format: 'date' | 'datetime' = 'datetime') => {
    if (!isoDateString) return { date: 'N/A', time: '' };
    try {
        const dateObj = new Date(isoDateString);
        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");

        const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' };
        const date = dateObj.toLocaleDateString('en-GB', dateOptions); 
        
        if (format === 'date') return { date, time: '' };

        const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: false };
        const time = dateObj.toLocaleTimeString('en-GB', timeOptions) + ' IST'; 
        
        return { date, time };
    } catch (e) {
        const [datePart] = isoDateString.split('T');
        return { date: datePart, time: 'N/A' };
    }
};

const mockPriceChangeSinceSaved = (id: number) => {
    const seededRandom = ((id * 98765) % 1500) / 100 - 7.5; // -7.5 to +7.5
    const color = seededRandom >= 0 ? 'text-green-600' : 'text-red-600';
    const sign = seededRandom >= 0 ? '+' : '';
    return <span className={`font-semibold ${color}`}>{`${sign}${seededRandom.toFixed(2)}%`}</span>;
};

const calculateGrowth = (current?: number, previous?: number): number | null => {
    if (current === undefined || previous === undefined || previous === null || current === null || previous === 0) {
        return null;
    }
    return ((current - previous) / Math.abs(previous)) * 100;
};

const formatGrowth = (growthPercent: number | null) => {
    if (growthPercent === null) {
        return <div className="inline-block px-1.5 py-0.5"><span className="text-gray-500 text-xs">N/A</span></div>;
    }

    const roundedGrowth = Math.round(Math.abs(growthPercent));

    if (roundedGrowth >= 10000) { // more than 4 digits (e.g., 10000%)
        return <div className="inline-block px-1.5 py-0.5"><span className="text-gray-500 text-xs">-</span></div>;
    }
    
    const isPositive = growthPercent >= 0;
    
    const containerClasses = isPositive 
        ? 'bg-green-50' 
        : 'bg-red-50';
        
    const contentClasses = isPositive
        ? 'text-green-600'
        : 'text-red-600';

    const sign = isPositive ? '▲' : '▼';
    
    return (
        <div className={`inline-flex items-center px-1.5 py-0.5 rounded-md ${containerClasses}`}>
            <span className={`font-semibold ${contentClasses}`}>{sign}</span>
            <span className={`font-bold text-xs ml-1 ${contentClasses}`}>{roundedGrowth}%</span>
        </div>
    );
};

const formatNumber = (value: number | undefined | null) => {
    if (value === undefined || value === null) return 'N/A';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
};


const getFinancialsForPeriod = (company_id: number, period: string): FinancialResult | undefined => {
    return mockFinancialResults.find(fr => fr.company.id === company_id && fr.period === period);
};

const parseFinancialYear = (fy: string) => {
    const match = fy.match(/(\d+)$/);
    if (!match) return { current: 'Current Yr', last: 'Last Yr' };

    const yearSuffix = parseInt(match[1], 10);
    const currentYear = yearSuffix < 100 ? 2000 + yearSuffix : yearSuffix;
    const lastYear = currentYear - 1;

    return { current: currentYear.toString(), last: lastYear.toString() };
};

const getDynamicHeaders = (period: string) => {
    const match = period.match(/Q(\d)FY(\d{2})/);
    if (!match) {
        return { current: 'Current Qtr', previous: 'Prev. Qtr', sameLY: 'Same Qtr LY' };
    }
    const quarter = parseInt(match[1], 10);
    const fy = parseInt(match[2], 10);
    const year = 2000 + fy - 1;
    let currentDate: Date;
    switch (quarter) {
        case 1: currentDate = new Date(year, 5, 1); break;
        case 2: currentDate = new Date(year, 8, 1); break;
        case 3: currentDate = new Date(year, 11, 1); break;
        case 4: currentDate = new Date(year + 1, 2, 1); break;
        default: new Date();
    }
    const previousDate = new Date(currentDate);
    previousDate.setMonth(previousDate.getMonth() - 3);
    const sameLYDate = new Date(currentDate);
    sameLYDate.setFullYear(sameLYDate.getFullYear() - 1);
    const options: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' };
    return {
        current: currentDate.toLocaleDateString('en-GB', options).replace(' ', ' '),
        previous: previousDate.toLocaleDateString('en-GB', options).replace(' ', ' '),
        sameLY: sameLYDate.toLocaleDateString('en-GB', options).replace(' ', ' '),
    };
};

const CategoryPill: React.FC<{ category: string }> = ({ category }) => {
    const content = category.replace(/_/g, ' ').toUpperCase();
    return (
        <span className="text-[11px] font-normal py-1 px-2.5 border border-[#e5e5e5] rounded text-[#666] uppercase tracking-[0.3px] whitespace-nowrap transition-all duration-150 ease">
            {content}
        </span>
    );
};

// --- Desktop List Item Components ---

const SavedAnnouncementListItem: React.FC<{
    item: SavedItem;
    onClick: (item: SavedItem) => void;
    isSelected: boolean;
}> = ({ item, onClick, isSelected }) => {
    const announcement = item.content as AnnouncementItem;
    const { company, headline, category_value, published_at, ai_sentiment } = announcement;
    const { date, time } = formatDateTimestamp(published_at);
    const formattedDateTime = `${date}, ${time.replace(' IST', '')}`;

    return (
        <div
            onClick={() => onClick(item)}
            className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200
                        ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
        >
            {isSelected && <div className="absolute top-0 left-0 h-full w-1 bg-blue-600"></div>}
            
            <div className="px-8 py-5">
                <div className="flex justify-between items-baseline mb-2">
                    <p className="text-sm font-medium text-black truncate" title={company.company_name}>
                        {company.company_name}
                    </p>
                    <CategoryPill category={category_value} />
                </div>

                <p className="text-[13px] font-normal text-gray-800 leading-normal line-clamp-2 mb-2" title={headline}>
                    {headline}
                </p>
                
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <p className="text-xs font-normal text-gray-400">
                            {formattedDateTime}
                        </p>
                        {item.priceChangeSinceSaved && (
                            <p className="text-xs">{item.priceChangeSinceSaved}</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const SavedFinancialResultListItem: React.FC<{
    item: SavedItem;
    onClick: (item: SavedItem) => void;
    isSelected: boolean;
}> = ({ item, onClick, isSelected }) => {
    const result = item.content as any;
    const { company, period, announcement, sales_yoy, pat_yoy, sales_current, sales_previous_year_period, pat_current, pat_previous_year_period } = result;
    const headers = getDynamicHeaders(period);
    
    const formatListItemTimestamp = (isoDateString?: string) => {
        if (!isoDateString) return 'N/A';
        const { date, time } = formatDateTimestamp(isoDateString);
        return `${date}, ${time.replace(' IST', '')}`;
    };

    return (
        <div
            onClick={() => onClick(item)}
            className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
        >
            {isSelected && <div className="absolute top-0 left-0 h-full w-1 bg-blue-600"></div>}
            <div className="px-6 py-5">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-base font-semibold text-gray-800">{company.company_name}</h3>
                        <p className="text-sm text-gray-500 mt-1">MCap: ₹{formatNumber(company.market_cap_cr)} Cr</p>
                    </div>
                    <div className="text-[11px] font-normal py-1 px-2.5 border border-[#e5e5e5] rounded text-[#666] uppercase tracking-[0.3px] whitespace-nowrap">
                        {period}
                    </div>
                </div>

                <div className="mt-5 space-y-3 text-sm">
                    <div className="grid grid-cols-5 gap-4 text-xs font-medium text-gray-500">
                        <div className="col-span-1">Metric</div>
                        <div className="col-span-1 text-right">YoY %</div>
                        <div className="col-span-1 text-right">{headers.current}</div>
                        <div className="col-span-1 text-right">{headers.previous}</div>
                        <div className="col-span-1 text-right">{headers.sameLY}</div>
                    </div>
                    <div className="grid grid-cols-5 gap-4 items-center">
                        <div className="col-span-1 text-gray-800 whitespace-nowrap">Revenue (Cr)</div>
                        <div className="col-span-1 text-right flex justify-end">{formatGrowth(sales_yoy)}</div>
                        <div className="col-span-1 text-right font-semibold text-gray-900">{formatNumber(sales_current)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(result.sales_previous_quarter)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(sales_previous_year_period)}</div>
                    </div>
                    <div className="grid grid-cols-5 gap-4 items-center">
                        <div className="col-span-1 text-gray-800 whitespace-nowrap">PAT (Cr)</div>
                        <div className="col-span-1 text-right flex justify-end">{formatGrowth(pat_yoy)}</div>
                        <div className="col-span-1 text-right font-semibold text-gray-900">{formatNumber(pat_current)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(result.pat_previous_quarter)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(pat_previous_year_period)}</div>
                    </div>
                </div>

                <div className="mt-6 flex justify-between items-center">
                    <p className="text-xs text-gray-500">{formatListItemTimestamp(announcement?.published_at || result.date)}</p>
                    <p className="text-xs">{item.priceChangeSinceSaved}</p>
                </div>
            </div>
        </div>
    );
};

const SavedAnnualReportListItem: React.FC<{
    item: SavedItem;
    onClick: (item: SavedItem) => void;
    isSelected: boolean;
}> = ({ item, onClick, isSelected }) => {
    const report = item.content as AnnualReport & { sales_yoy: number | null, pat_yoy: number | null };
    const { company, financial_year, sales_current_year, sales_previous_year, pat_current_year, pat_previous_year, sales_yoy, pat_yoy, date: reportDate } = report;
    const headers = parseFinancialYear(financial_year);
    const { date, time } = formatDateTimestamp(reportDate, 'datetime');

    return (
        <div onClick={() => onClick(item)} className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
            {isSelected && <div className="absolute top-0 left-0 h-full w-1 bg-blue-600"></div>}
            <div className="px-6 py-5">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-base font-semibold text-gray-800">{company.company_name}</h3>
                        <p className="text-sm text-gray-500 mt-1">MCap: ₹{formatNumber(company.market_cap_cr)} Cr</p>
                    </div>
                    <div className="text-[11px] font-normal py-1 px-2.5 border border-[#e5e5e5] rounded text-[#666] uppercase tracking-[0.3px] whitespace-nowrap">{financial_year}</div>
                </div>
                <div className="mt-5 space-y-3 text-sm">
                    <div className="grid grid-cols-4 gap-4 text-xs font-medium text-gray-500">
                        <div className="col-span-1">Metric</div>
                        <div className="col-span-1 text-right">YoY %</div>
                        <div className="col-span-1 text-right">{headers.current}</div>
                        <div className="col-span-1 text-right">{headers.last}</div>
                    </div>
                    <div className="grid grid-cols-4 gap-4 items-center">
                        <div className="col-span-1 text-gray-800 whitespace-nowrap">Revenue (Cr)</div>
                        <div className="col-span-1 text-right flex justify-end">{formatGrowth(sales_yoy)}</div>
                        <div className="col-span-1 text-right font-semibold text-gray-900">{formatNumber(sales_current_year)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(sales_previous_year)}</div>
                    </div>
                    <div className="grid grid-cols-4 gap-4 items-center">
                        <div className="col-span-1 text-gray-800 whitespace-nowrap">PAT (Cr)</div>
                        <div className="col-span-1 text-right flex justify-end">{formatGrowth(pat_yoy)}</div>
                        <div className="col-span-1 text-right font-semibold text-gray-900">{formatNumber(pat_current_year)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(pat_previous_year)}</div>
                    </div>
                </div>
                 <div className="mt-6 flex justify-between items-center">
                    <p className="text-xs text-gray-500">{date}, {time}</p>
                    <p className="text-xs">{item.priceChangeSinceSaved}</p>
                </div>
            </div>
        </div>
    );
};

const SavedLargeDealListItem: React.FC<{
    item: SavedItem;
    onClick: (item: SavedItem) => void;
    isSelected: boolean;
}> = ({ item, onClick, isSelected }) => {
    const deal = item.content as LargeDeal;
    const { company, deal_date, transaction_type, entity_name, value_cr, quantity, avg_price } = deal;
    const { date } = formatDateTimestamp(deal_date, 'date');
    const transactionPillClass = transaction_type === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';

    return (
        <div onClick={() => onClick(item)} className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
            {isSelected && <div className="absolute top-0 left-0 h-full w-1 bg-blue-600"></div>}
            <div className="px-6 py-5">
                <div className="flex justify-between items-start mb-2">
                    <p className="text-sm font-semibold text-gray-800 truncate pr-4" title={entity_name}>
                        {entity_name}
                    </p>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-md ${transactionPillClass} flex-shrink-0`}>{transaction_type}</span>
                </div>
                <div className="mb-3">
                    <p className="text-sm text-gray-600">{company.company_name}</p>
                    <p className="text-xs text-gray-500">MCap: ₹{formatNumber(company.market_cap_cr)} Cr</p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div><p className="text-xs text-gray-500">Qty</p><p className="text-sm font-medium text-gray-800 mt-1">{formatNumber(quantity)}</p></div>
                    <div><p className="text-xs text-gray-500">Avg. Price</p><p className="text-sm font-medium text-gray-800 mt-1">₹{formatNumber(avg_price)}</p></div>
                    <div><p className="text-xs text-gray-500">Value (Cr)</p><p className="text-sm font-medium text-gray-800 mt-1">₹{formatNumber(value_cr)}</p></div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                    <p className="text-xs text-gray-500">{date}</p>
                    <p className="text-xs">{item.priceChangeSinceSaved}</p>
                </div>
            </div>
        </div>
    );
};

const SavedCorporateActionListItem: React.FC<{
    item: SavedItem;
    onClick: (item: SavedItem) => void;
    isSelected: boolean;
}> = ({ item, onClick, isSelected }) => {
    const action = item.content as CorporateActionItem;
    const { company, action_type, details, date } = action;
    const { date: formattedDate } = formatDateTimestamp(date, 'date');

    return (
        <div onClick={() => onClick(item)} className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
            {isSelected && <div className="absolute top-0 left-0 h-full w-1 bg-blue-600"></div>}
            <div className="px-6 py-5">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-base font-semibold text-gray-800">{company.company_name}</h3>
                    <div className="text-[11px] font-normal py-1 px-2.5 border border-[#e5e5e5] rounded text-[#666] uppercase tracking-[0.3px] whitespace-nowrap">{action_type}</div>
                </div>
                <p className="text-sm text-gray-700 mb-3">{details}</p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                    <div className="flex items-center"><IconCalendar className="w-3.5 h-3.5 mr-1.5" /><span>{formattedDate}</span></div>
                    <p className="text-xs">{item.priceChangeSinceSaved}</p>
                </div>
            </div>
        </div>
    );
};

const SortDropdown: React.FC<{ value: string; onChange: (value: string) => void; }> = ({ value, onChange }) => {
  const options = [
    { value: 'latest_saved', label: 'Latest Saved' },
    { value: 'latest_event', label: 'Latest Event Date' },
  ];
  return (
    <div className="flex items-center">
      <label htmlFor="master-sort" className="text-sm font-medium text-gray-500 mr-2">Sort by:</label>
      <div className="relative">
        <select
          id="master-sort"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="appearance-none bg-white border border-gray-300 text-gray-800 text-sm font-medium rounded-md py-1.5 pl-3 pr-8 hover:border-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
          <IconChevronDown className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

// --- Main Page Component ---
const SavedPage: React.FC = () => {
    const { 
        savedItemsData,
        selectedWatchlistFilters, watchlists,
        selectedMarketCapFilters, sectorFilters,
        updateItemNote
    } = useAppContext();
    const [dataVersion, setDataVersion] = useState(0);
    const onUpdate = useCallback(() => setDataVersion(v => v + 1), []);
    const { openSaveModal, openUnsaveModal, SaveActionModals } = useSaveAction({ onUpdate });
    
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || TABS_CONFIG_SAVED[0].key;
    
    const [isPanelVisible, setPanelVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState<SavedItem | null>(null);

    const [visibleMobileItems, setVisibleMobileItems] = useState(15);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const observerTarget = useRef<HTMLDivElement | null>(null);
    const mainScrollRef = useRef<HTMLElement | null>(null);

    const [masterSort, setMasterSort] = useState('latest_saved');
    
    useEffect(() => {
        mainScrollRef.current = document.querySelector('main');
    }, []);

    useEffect(() => {
        setVisibleMobileItems(15);
        setIsLoadingMore(false);
    }, [activeTab]);


    const handleRowClick = useCallback((item: SavedItem) => {
        setSelectedItem(item);
        if (window.matchMedia('(max-width: 1023px)').matches) {
            setPanelVisible(true);
        }
    }, []);

    const closePanel = useCallback(() => {
        setPanelVisible(false);
        setTimeout(() => setSelectedItem(null), 300);
    }, []);
    
    const handleShare = useCallback((item: SavedItem) => {
        const url = (item.content as any).source_url;
        if (url && url !== '#') {
            navigator.clipboard.writeText(url).then(() => {
                alert('Link copied to clipboard!');
            }, () => {
                alert('Failed to copy link.');
            });
        } else {
            alert(`Sharing mock for ${item.item_type}: ID ${item.content.id}`);
        }
    }, []);

    const handleDownload = useCallback((item: SavedItem) => {
        alert(`Downloading PDF for ${item.item_type}: ID ${item.content.id}`);
    }, []);
    
    const allSavedItemsFromContext = useMemo(() => {
        return Array.from(savedItemsData.values()).map(item => ({
            ...item,
            priceChangeSinceSaved: mockPriceChangeSinceSaved(item.id)
        })).sort((a,b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime()) as SavedItem[];
    }, [savedItemsData, dataVersion]);

    useEffect(() => {
        if (selectedItem) {
            const updatedItem = allSavedItemsFromContext.find(item => item.id === selectedItem.id);
            // Check if item still exists and if it has changed
            if (updatedItem && JSON.stringify(updatedItem) !== JSON.stringify(selectedItem)) {
                setSelectedItem(updatedItem);
            } else if (!updatedItem) {
                // Item was unsaved
                setSelectedItem(null);
            }
        }
    }, [allSavedItemsFromContext, selectedItem]);

    const handlePanelSave = (item: AnyItem, itemType: SavedItemType) => {
        const savedItem = allSavedItemsFromContext.find(si => si.item_type === itemType && si.content.id === item.id);
        if (savedItem) {
            openUnsaveModal(savedItem.content, savedItem.item_type);
        }
    };

    const handleShareFromPanel = (item: AnyItem, itemType: SavedItemType) => {
        const savedItem = allSavedItemsFromContext.find(si => si.item_type === itemType && si.content.id === item.id);
        if (savedItem) {
            handleShare(savedItem);
        }
    };
    
    const handleDownloadFromPanel = (item: AnyItem, itemType: SavedItemType) => {
        const savedItem = allSavedItemsFromContext.find(si => si.item_type === itemType && si.content.id === item.id);
        if (savedItem) {
            handleDownload(savedItem);
        }
    };
  
    const augmentedSavedItems = useMemo(() => {
        return allSavedItemsFromContext.map(item => {
            if (item.item_type === 'FINANCIAL_RESULT') {
                const content = item.content as FinancialResult;
                const sales_yoy = calculateGrowth(content.sales_current, content.sales_previous_year_period);
                const pat_yoy = calculateGrowth(content.pat_current, content.pat_previous_year_period);
                return { ...item, content: { ...content, sales_yoy, pat_yoy } };
            }
            if (item.item_type === 'CONCALL_TRANSCRIPT' || item.item_type === 'INVESTOR_PRESENTATION') {
                const content = item.content as ConcallTranscript | InvestorPresentation;
                const financials = getFinancialsForPeriod((item.content as any).company.id, (item.content as any).period);
                const sales_yoy = financials ? calculateGrowth(financials.sales_current, financials.sales_previous_year_period) : null;
                const pat_yoy = financials ? calculateGrowth(financials.pat_current, financials.pat_previous_year_period) : null;
                const augmentedContent = { 
                    ...content, 
                    sales_yoy, 
                    pat_yoy, 
                    announcement: { published_at: content.date },
                    sales_current: financials?.sales_current,
                    sales_previous_quarter: financials?.sales_previous_quarter,
                    sales_previous_year_period: financials?.sales_previous_year_period,
                    pat_current: financials?.pat_current,
                    pat_previous_quarter: financials?.pat_previous_quarter,
                    pat_previous_year_period: financials?.pat_previous_year_period
                };
                return { ...item, content: augmentedContent };
            }
            if (item.item_type === 'ANNUAL_REPORT') {
                const content = item.content as AnnualReport;
                const sales_yoy = calculateGrowth(content.sales_current_year, content.sales_previous_year);
                const pat_yoy = calculateGrowth(content.pat_current_year, content.pat_previous_year);
                return { ...item, content: { ...content, sales_yoy, pat_yoy } };
            }
            return item;
        });
    }, [allSavedItemsFromContext]);

    const filteredSavedItems = useMemo(() => {
        let items = [...augmentedSavedItems];
        if (selectedWatchlistFilters.length > 0) {
            const companyIdsInWatchlists = new Set(watchlists.filter(wl => selectedWatchlistFilters.includes(wl.id)).flatMap(wl => wl.companies));
            items = items.filter(item => 'company_id' in item.content && companyIdsInWatchlists.has(item.content.company_id));
        }
        if (selectedMarketCapFilters.length > 0) {
            items = items.filter(item => 'company' in item.content && item.content.company.market_cap_cr != null && selectedMarketCapFilters.some(range => (range.value.min == null || item.content.company.market_cap_cr! >= range.value.min) && (range.value.max == null || item.content.company.market_cap_cr! < range.value.max)));
        }
        const checkedSectors = new Set(sectorFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
        if (checkedSectors.size > 0) {
            items = items.filter(item => 'company' in item.content && item.content.company.sector && checkedSectors.has(item.content.company.sector));
        }
        return items;
    }, [augmentedSavedItems, selectedWatchlistFilters, watchlists, selectedMarketCapFilters, sectorFilters]);

    const tabCounts = useMemo(() => {
        const counts: { [key: string]: number } = {};
        TABS_CONFIG_SAVED.forEach(tab => counts[tab.name] = 0);
        
        filteredSavedItems.forEach(item => {
            switch (item.item_type) {
                case 'ANNOUNCEMENT': counts['Announcements']++; break;
                case 'FINANCIAL_RESULT': counts['Financial Results']++; break;
                case 'CONCALL_TRANSCRIPT': counts['Concall Transcripts']++; break;
                case 'INVESTOR_PRESENTATION': counts['Investor Presentations']++; break;
                case 'ANNUAL_REPORT': counts['Annual Reports']++; break;
                case 'CORPORATE_ACTION': counts['Corporate Actions']++; break;
                case 'LARGE_DEAL':
                    const dealType = (item.content as LargeDeal).deal_type;
                    if (dealType === 'INSIDER') counts['Insider Trades']++;
                    else counts['Bulk & Block Deals']++;
                    break;
            }
        });
        return counts;
    }, [filteredSavedItems]);

    const itemsForCurrentTab = useMemo(() => {
        const activeTabConfig = TABS_CONFIG_SAVED.find(t => t.key === activeTab);
        const activeTabName = activeTabConfig ? activeTabConfig.name : '';
    
        let items: SavedItem[];
        switch (activeTabName) {
            case 'Announcements': items = filteredSavedItems.filter(item => item.item_type === 'ANNOUNCEMENT'); break;
            case 'Financial Results': items = filteredSavedItems.filter(item => item.item_type === 'FINANCIAL_RESULT'); break;
            case 'Concall Transcripts': items = filteredSavedItems.filter(item => item.item_type === 'CONCALL_TRANSCRIPT'); break;
            case 'Investor Presentations': items = filteredSavedItems.filter(item => item.item_type === 'INVESTOR_PRESENTATION'); break;
            case 'Annual Reports': items = filteredSavedItems.filter(item => item.item_type === 'ANNUAL_REPORT'); break;
            case 'Bulk & Block Deals': items = filteredSavedItems.filter(item => item.item_type === 'LARGE_DEAL' && ((item.content as LargeDeal).deal_type === 'BULK' || (item.content as LargeDeal).deal_type === 'BLOCK')); break;
            case 'Insider Trades': items = filteredSavedItems.filter(item => item.item_type === 'LARGE_DEAL' && (item.content as LargeDeal).deal_type === 'INSIDER'); break;
            case 'Corporate Actions': items = filteredSavedItems.filter(item => item.item_type === 'CORPORATE_ACTION'); break;
            default: items = [];
        }
        
        items.sort((a, b) => {
            if (masterSort === 'latest_event') {
                return new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime();
            }
            return new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime();
        });

        return items;
    }, [activeTab, filteredSavedItems, masterSort]);
    
    const mobileItems = useMemo(() => {
        return itemsForCurrentTab.slice(0, visibleMobileItems);
    }, [itemsForCurrentTab, visibleMobileItems]);

    const loadMoreItems = useCallback(() => {
        if (isLoadingMore || visibleMobileItems >= itemsForCurrentTab.length) return;
        setIsLoadingMore(true);
        setTimeout(() => { setVisibleMobileItems(prev => prev + 15); setIsLoadingMore(false); }, 500);
    }, [isLoadingMore, visibleMobileItems, itemsForCurrentTab.length]);

    useEffect(() => {
        const observer = new IntersectionObserver( (entries) => { if (entries[0]?.isIntersecting) loadMoreItems(); }, { root: mainScrollRef.current, rootMargin: '0px 0px 1000px 0px', threshold: 0 });
        const target = observerTarget.current;
        if (target) observer.observe(target);
        return () => { if (target) observer.unobserve(target); };
    }, [loadMoreItems]);
    
    if (allSavedItemsFromContext.length === 0) {
        return (
         <div className="flex flex-col items-center justify-center h-full text-center p-10 bg-white rounded-lg shadow">
           <IconBookmark className="w-20 h-20 text-gray-300 mb-6" />
           <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Saved Items Yet</h2>
           <p className="text-gray-500">Start saving announcements or market data to see them here.</p>
         </div>
       );
    }

    return (
        <div className="h-full flex flex-col">
            <div className="border-b border-gray-200 pb-4 px-6 lg:px-0">
                <nav className="hidden lg:flex items-center space-x-2">
                    {TABS_CONFIG_SAVED.map(({key, name}) => {
                        const count = tabCounts[name] || 0;
                        const isActive = activeTab === key;
                        return (
                            <button
                                key={key}
                                onClick={() => setSearchParams({ tab: key })}
                                className={`inline-flex items-center space-x-2 rounded-md border px-3 py-1.5 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 ${
                                    isActive
                                        ? 'bg-white border-gray-300 shadow-sm text-gray-800'
                                        : 'border-transparent text-gray-500 hover:bg-gray-100'
                                }`}
                            >
                                <span>{name}</span>
                                {count != null && (
                                    <span className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                                        isActive ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-600'
                                    }`}>
                                        {count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>
            </div>

            <div className="flex-grow mt-0 overflow-y-auto">
                {itemsForCurrentTab.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-10">
                        <IconBookmark className="w-16 h-16 text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700">No Saved {TABS_CONFIG_SAVED.find(t => t.key === activeTab)?.name}</h3>
                        <p className="text-sm text-gray-500 mt-1">You can save items from the Market Feed to find them here later.</p>
                    </div>
                ) : (
                    <>
                        <div className="hidden lg:flex h-full">
                            <DesktopMasterDetailView
                                items={itemsForCurrentTab}
                                selectedItem={selectedItem}
                                onSelectItem={setSelectedItem}
                                onUnsave={(item) => openUnsaveModal(item.content, item.item_type)}
                                onShare={handleShare}
                                onDownload={handleDownload}
                                masterSort={masterSort}
                                setMasterSort={setMasterSort}
                                onUpdateNote={updateItemNote}
                            />
                        </div>
                        <div className="lg:hidden p-2 bg-gray-50">
                            <div className="space-y-2">
                                {mobileItems.map(item => {
                                    const commonProps = { key:item.id, onClick:() => handleRowClick(item), onEditNote:() => openUnsaveModal(item.content, item.item_type), onUnsave:() => openUnsaveModal(item.content, item.item_type), onShare:() => handleShare(item), onDownload:() => handleDownload(item), priceChangeSinceSaved:item.priceChangeSinceSaved, isSavedPage: true };
                                    switch(item.item_type) {
                                        case 'ANNOUNCEMENT': return <AnnouncementCard {...commonProps} announcement={item.content as AnnouncementItem} isRead={false} onSaveToggle={() => {}} showSentiment={false} />;
                                        case 'FINANCIAL_RESULT': case 'CONCALL_TRANSCRIPT': case 'INVESTOR_PRESENTATION': return <FinancialResultCard {...commonProps} result={item.content as any} />;
                                        case 'ANNUAL_REPORT': return <AnnualReportCard {...commonProps} report={item.content as any} />;
                                        case 'LARGE_DEAL': return <LargeDealCard {...commonProps} deal={item.content as LargeDeal} isInsider={(item.content as LargeDeal).deal_type === 'INSIDER'} />;
                                        case 'CORPORATE_ACTION': return <CorporateActionCard {...commonProps} action={item.content as CorporateActionItem} />;
                                        default: return null;
                                    }
                                })}
                            </div>
                            {isLoadingMore && <div className="py-4 flex justify-center items-center"><IconLoader className="w-6 h-6 animate-spin text-gray-500" /></div>}
                            <div ref={observerTarget}></div>
                            {!isLoadingMore && visibleMobileItems >= itemsForCurrentTab.length && itemsForCurrentTab.length > 0 && <EndOfFeed />}
                        </div>
                    </>
                )}
            </div>
    
            <SaveActionModals />
            
            <DetailsSidePanel 
                item={selectedItem?.content} 
                itemType={selectedItem?.item_type || null} 
                isVisible={isPanelVisible} 
                onClose={closePanel} 
                onSave={handlePanelSave} 
                onShare={handleShareFromPanel} 
                onDownload={handleDownloadFromPanel}
                priceChangeSinceSaved={selectedItem?.priceChangeSinceSaved}
            />
        </div>
    );
};

// --- Desktop Master/Detail Component ---
interface DesktopMasterDetailViewProps {
    items: SavedItem[];
    selectedItem: SavedItem | null;
    onSelectItem: (item: SavedItem | null) => void;
    onUnsave: (item: SavedItem) => void;
    onShare: (item: SavedItem) => void;
    onDownload: (item: SavedItem) => void;
    masterSort: string;
    setMasterSort: (value: string) => void;
    onUpdateNote: (originalItemId: number, itemType: SavedItemType, newNotes: string) => void;
}

const DesktopMasterDetailView: React.FC<DesktopMasterDetailViewProps> = ({ items, selectedItem, onSelectItem, onUnsave, onShare, onDownload, masterSort, setMasterSort, onUpdateNote }) => {
    
    const renderListItem = (item: SavedItem, isSelected: boolean) => {
        switch(item.item_type) {
            case 'ANNOUNCEMENT': return <SavedAnnouncementListItem item={item} onClick={onSelectItem} isSelected={isSelected} />;
            case 'FINANCIAL_RESULT': case 'CONCALL_TRANSCRIPT': case 'INVESTOR_PRESENTATION': return <SavedFinancialResultListItem item={item} onClick={onSelectItem} isSelected={isSelected} />;
            case 'ANNUAL_REPORT': return <SavedAnnualReportListItem item={item} onClick={onSelectItem} isSelected={isSelected} />;
            case 'LARGE_DEAL': return <SavedLargeDealListItem item={item} onClick={onSelectItem} isSelected={isSelected} />;
            case 'CORPORATE_ACTION': return <SavedCorporateActionListItem item={item} onClick={onSelectItem} isSelected={isSelected} />;
            default: return null;
        }
    };
    
    const renderDetailPanel = () => {
        if (!selectedItem) {
             return <div className="flex items-center justify-center h-full text-center text-gray-500 p-4"><p>Select an item to view details.</p></div>;
        }
        
        let crumbs: ({ name: string; path: string } | null)[] = [{ name: 'Saved', path: RoutesPath.SAVED }];
        let title: React.ReactNode = 'Details';
        let metaInfo: React.ReactNode = null;
        const { date, time } = formatDateTimestamp(selectedItem.eventDate);

        switch(selectedItem.item_type) {
            case 'ANNOUNCEMENT': {
                const ann = selectedItem.content as AnnouncementItem;
                const categoryInfo = FilterCategoriesData.flatMap(g => g.subCategories).find(s => s.value === ann.category_value);
                crumbs.push({ name: 'Announcements', path: `${RoutesPath.SAVED}?tab=Announcements`});
                if (categoryInfo) crumbs.push({ name: categoryInfo.name, path: `${RoutesPath.CATEGORY_PAGE_BASE}/${ann.category_value}` });
                crumbs.push({ name: ann.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${ann.company.id}` });
                title = ann.headline;
                metaInfo = <p className="text-sm text-black">{date} - {time}</p>;
                break;
            }
            case 'FINANCIAL_RESULT': {
                const fr = selectedItem.content as FinancialResult;
                crumbs.push({ name: 'Financial Results', path: `${RoutesPath.SAVED}?tab=Financial Results`});
                crumbs.push({ name: fr.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${fr.company.id}` });
                title = fr.announcement.headline;
                metaInfo = <p className="text-sm text-black">{date} - {time}</p>;
                break;
            }
            // Add similar cases for other item types
        }
        
        const actionBtnClass = "flex items-center space-x-2 py-[5px] px-3 rounded border border-[#e5e5e5] bg-white text-xs font-normal cursor-pointer transition-all duration-150 ease text-[#666] hover:bg-gray-100";
        
        return (
             <DetailViewPanel
                isBoxed={false}
                breadcrumbs={<Breadcrumbs crumbs={crumbs} />}
                title={title}
                metaInfo={metaInfo}
                note={selectedItem.note}
                priceChangeSinceSaved={selectedItem.priceChangeSinceSaved}
                actionButtons={
                    <div className="flex items-center space-x-2">
                        <button onClick={() => onUnsave(selectedItem)} className={actionBtnClass}>
                            <IconBookmarkFilled className="w-4 h-4 text-blue-600"/>
                            <span>Saved</span>
                        </button>
                        <button onClick={() => onShare(selectedItem)} className={actionBtnClass}><IconShare className="w-4 h-4"/><span>Share</span></button>
                        {selectedItem.item_type !== 'LARGE_DEAL' && selectedItem.item_type !== 'CORPORATE_ACTION' && 
                            <button onClick={() => onDownload(selectedItem)} className={actionBtnClass}><IconDownload className="w-4 h-4"/><span>Download</span></button>
                        }
                    </div>
                }
            >
                <ItemDetailContent item={selectedItem.content} itemType={selectedItem.item_type} />
            </DetailViewPanel>
        );
    };

    return (
        <MasterDetailLayout
            masterHeader={
                <div className="p-4 border-b border-gray-200">
                    <SortDropdown value={masterSort} onChange={setMasterSort} />
                </div>
            }
            items={items}
            renderItem={(item, isSelected) => renderListItem(item, isSelected)}
            selectedItem={selectedItem}
            onSelectItem={onSelectItem}
            detailContent={renderDetailPanel()}
            placeholderContent={<div className="flex items-center justify-center h-full text-center text-gray-500 p-4"><p>Select an item to view details.</p></div>}
            emptyState={<div className="p-8 text-center text-gray-500"><p>No saved items found.</p></div>}
        />
    );
};

export default SavedPage;
