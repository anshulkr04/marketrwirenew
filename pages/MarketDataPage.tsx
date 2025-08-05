import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FinancialResult, LargeDeal, ConcallTranscript, InvestorPresentation, AnnualReport, SavedItemType, SavedItemContent, CorporateActionItem, AnyItem, SavedItem, Sentiment, AnnouncementItem } from '../types';
import Pagination from '../components/ui/Pagination';
import { RoutesPath, IconBookmark, IconBookmarkFilled, IconX, IconShare, IconDownload, IconChevronUp, IconChevronDown, IconSelector, IconLoader, IconChevronRight, IconCalendar, IconEdit, TABS_CONFIG_MARKET_FEED } from '../constants';
import { useAppContext } from '../contexts/AppContext';
import DetailsSidePanel, { Breadcrumbs, ItemDetailContent } from '../components/ui/DetailsSidePanel';
import { mockFinancialResults, mockConcallTranscripts, mockInvestorPresentations, mockAnnualReports, mockLargeDeals, mockCorporateActionItems, rawMockAnnouncements } from '../services/mockData';
import FinancialResultsTable from '../components/tables/FinancialResultsTable';
import LargeDealsTable from '../components/tables/LargeDealsTable';
import { useSaveAction } from '../hooks/useSaveAction';
import FinancialResultCard from '../components/cards/FinancialResultCard';
import AnnualReportCard from '../components/cards/AnnualReportCard';
import LargeDealCard from '../components/cards/LargeDealCard';
import CorporateActionCard from '../components/cards/CorporateActionCard';
import AnnouncementCard from '../components/cards/AnnouncementCard';
import EmptyStateWithDateFilter from '../components/ui/EmptyStateWithDateFilter';
import EndOfFeed from '../components/ui/EndOfFeed';
import DetailViewPanel from '../components/ui/DetailViewPanel';
import { FilterCategoriesData } from '../constants';

const ITEMS_PER_PAGE_DESKTOP = 20;
const ITEMS_PER_PAGE_MOBILE = 15;
type SortConfig = { key: string | string[]; direction: 'ascending' | 'descending' } | null;

// --- Helper Functions & Components ---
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

const formatDateTimeForListItem = (isoDateString?: string): { date: string, time: string, full: string } => {
    if (!isoDateString) return { date: 'N/A', time: '', full: 'N/A' };
    try {
        const dateObj = new Date(isoDateString);
        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");
        
        const datePart = dateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
        const timePart = dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
        
        return {
            date: datePart,
            time: `${timePart} IST`,
            full: `${datePart} · ${timePart} IST`
        };
    } catch (e) {
        return { date: isoDateString, time: '', full: isoDateString };
    }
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
        default: currentDate = new Date();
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

const parseFinancialYear = (fy: string) => {
    const match = fy.match(/(\d+)$/);
    if (!match) return { current: 'Current Yr', last: 'Last Yr' };

    const yearSuffix = parseInt(match[1], 10);
    const currentYear = yearSuffix < 100 ? 2000 + yearSuffix : yearSuffix;
    const lastYear = currentYear - 1;

    return { current: currentYear.toString(), last: lastYear.toString() };
};

// --- Sub-Components for this Page ---

const CategoryPill: React.FC<{ category: string }> = ({ category }) => {
    const content = category.replace(/_/g, ' ').toUpperCase();
    return (
        <span className="text-[11px] font-normal py-1 px-2.5 border border-[#e5e5e5] rounded text-[#666] uppercase tracking-[0.3px] whitespace-nowrap transition-all duration-150 ease">
            {content}
        </span>
    );
};

const AnnouncementListItem: React.FC<{
    announcement: AnnouncementItem;
    onClick: (item: AnnouncementItem) => void;
    isSelected: boolean;
    isRead: boolean;
}> = ({ announcement, onClick, isSelected, isRead }) => {
    const { company, headline, category_value, published_at, ai_sentiment } = announcement;
    const { full: formattedDateTime } = formatDateTimeForListItem(published_at);

    const sentimentColor =
        ai_sentiment === Sentiment.Positive ? 'bg-green-500' :
        ai_sentiment === Sentiment.Negative ? 'bg-red-500' :
        'bg-yellow-400';

    return (
        <div
            onClick={() => onClick(announcement)}
            className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200
                        ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'} ${isRead && !isSelected ? 'opacity-60' : ''}`}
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
                    <p className="text-xs font-normal text-gray-400">
                        {formattedDateTime}
                    </p>
                    <div
                        className={`w-1.5 h-1.5 rounded-full ${sentimentColor}`}
                        title={`Sentiment: ${ai_sentiment}`}
                    ></div>
                </div>
            </div>
        </div>
    );
};

const FinancialResultListItem: React.FC<{
    result: any;
    onClick: (item: any) => void;
    isSelected: boolean;
}> = ({ result, onClick, isSelected }) => {
    const { company, period, announcement, sales_current, sales_previous_year_period, pat_current, pat_previous_year_period, sales_yoy, pat_yoy } = result;
    const headers = getDynamicHeaders(period);
    
    const formatListItemTimestamp = (isoDateString?: string) => {
        if (!isoDateString) return 'N/A';
        const { date, time } = formatDateTimestamp(isoDateString);
        return `${date}, ${time.replace(' IST', '')}`;
    };

    return (
        <div
            onClick={() => onClick(result)}
            className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
        >
            {isSelected && <div className="absolute top-0 left-0 h-full w-1 bg-blue-600"></div>}
            <div className="px-6 py-5">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-base font-semibold text-gray-800">{company.company_name}</h3>
                        <p className="text-sm text-gray-500 mt-1">MCap: ₹{formatNumber(company.market_cap_cr)} Cr</p>
                    </div>
                    <div className="text-[11px] font-normal py-1 px-2.5 border border-[#e5e5e5] rounded text-[#666] uppercase tracking-[0.3px] whitespace-nowrap">
                        {period}
                    </div>
                </div>

                {/* Body Table */}
                <div className="mt-5 space-y-3 text-sm">
                    {/* Headers */}
                    <div className="grid grid-cols-5 gap-4 text-xs font-medium text-gray-500">
                        <div className="col-span-1">Metric</div>
                        <div className="col-span-1 text-right">YoY %</div>
                        <div className="col-span-1 text-right">{headers.current}</div>
                        <div className="col-span-1 text-right">{headers.previous}</div>
                        <div className="col-span-1 text-right">{headers.sameLY}</div>
                    </div>
                    {/* Revenue Row */}
                    <div className="grid grid-cols-5 gap-4 items-center">
                        <div className="col-span-1 text-gray-800 whitespace-nowrap">Revenue (Cr)</div>
                        <div className="col-span-1 text-right flex justify-end">{formatGrowth(sales_yoy)}</div>
                        <div className="col-span-1 text-right font-semibold text-gray-900">{formatNumber(sales_current)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(result.sales_previous_quarter)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(sales_previous_year_period)}</div>
                    </div>
                    {/* PAT Row */}
                    <div className="grid grid-cols-5 gap-4 items-center">
                        <div className="col-span-1 text-gray-800 whitespace-nowrap">PAT (Cr)</div>
                        <div className="col-span-1 text-right flex justify-end">{formatGrowth(pat_yoy)}</div>
                        <div className="col-span-1 text-right font-semibold text-gray-900">{formatNumber(pat_current)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(result.pat_previous_quarter)}</div>
                        <div className="col-span-1 text-right text-gray-700">{formatNumber(pat_previous_year_period)}</div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 flex justify-between items-center">
                    <p className="text-xs text-gray-500">{formatListItemTimestamp(announcement?.published_at)}</p>
                </div>
            </div>
        </div>
    );
};

const AnnualReportListItem: React.FC<{
    report: AnnualReport & { sales_yoy: number | null, pat_yoy: number | null };
    onClick: (item: AnnualReport) => void;
    isSelected: boolean;
}> = ({ report, onClick, isSelected }) => {
    const { company, financial_year, sales_current_year, sales_previous_year, pat_current_year, pat_previous_year, sales_yoy, pat_yoy, date: reportDate } = report;
    const headers = parseFinancialYear(financial_year);
    const { date, time } = formatDateTimestamp(reportDate, 'datetime');

    return (
        <div onClick={() => onClick(report)} className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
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
                </div>
            </div>
        </div>
    );
};

const LargeDealListItem: React.FC<{
    deal: LargeDeal;
    onClick: (item: LargeDeal) => void;
    isSelected: boolean;
}> = ({ deal, onClick, isSelected }) => {
    const { company, deal_date, transaction_type, entity_name, value_cr, investor, quantity, avg_price } = deal;
    const { date } = formatDateTimestamp(deal_date, 'date');
    const transactionPillClass = transaction_type === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';

    return (
        <div onClick={() => onClick(deal)} className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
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
                <div className="mt-4 flex justify-between items-center"><p className="text-xs text-gray-500">{date}</p></div>
            </div>
        </div>
    );
};

const CorporateActionListItem: React.FC<{
    action: CorporateActionItem;
    onClick: (item: CorporateActionItem) => void;
    isSelected: boolean;
}> = ({ action, onClick, isSelected }) => {
    const { company, action_type, details, date } = action;
    const { date: formattedDate } = formatDateTimestamp(date, 'date');

    return (
        <div onClick={() => onClick(action)} className={`relative border-b border-gray-200 cursor-pointer transition-colors duration-200 ${isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
            {isSelected && <div className="absolute top-0 left-0 h-full w-1 bg-blue-600"></div>}
            <div className="px-6 py-5">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-base font-semibold text-gray-800">{company.company_name}</h3>
                    <div className="text-[11px] font-normal py-1 px-2.5 border border-[#e5e5e5] rounded text-[#666] uppercase tracking-[0.3px] whitespace-nowrap">{action_type}</div>
                </div>
                <p className="text-sm text-gray-700 mb-3">{details}</p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                    <div className="flex items-center"><IconCalendar className="w-3.5 h-3.5 mr-1.5" /><span>{formattedDate}</span></div>
                </div>
            </div>
        </div>
    );
};

const SortDropdown: React.FC<{
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}> = ({ options, value, onChange }) => {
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

const DesktopMasterDetailView: React.FC<{
    items: AnyItem[];
    activeTab: string;
    onSaveToggle: (item: AnyItem, type: SavedItemType) => void;
    onShareClick: (item: AnyItem, type: SavedItemType) => void;
    onDownloadClick: (item: AnyItem, type: SavedItemType) => void;
    masterSort: string;
    setMasterSort: (value: string) => void;
    sortOptions: { value: string; label: string }[];
    readAnnouncementIds: ReadonlySet<number>;
    markAsRead: (id: number) => void;
}> = ({ items, activeTab, onSaveToggle, onShareClick, onDownloadClick, masterSort, setMasterSort, sortOptions, readAnnouncementIds, markAsRead }) => {
    const { isItemSaved, getItemNotes } = useAppContext();
    const [selectedItem, setSelectedItem] = useState<AnyItem | null>(null);
    
    const [masterPanelWidth, setMasterPanelWidth] = useState(400);
    const [isResizing, setIsResizing] = useState(false);
    const masterPanelRef = useRef<HTMLDivElement | null>(null);

    const [visibleDesktopItems, setVisibleDesktopItems] = useState(ITEMS_PER_PAGE_DESKTOP);
    const [isDesktopLoadingMore, setIsDesktopLoadingMore] = useState(false);
    const desktopObserverTarget = useRef<HTMLDivElement | null>(null);
    const masterScrollContainerRef = useRef<HTMLDivElement | null>(null);
    
    const tabsWithMasterSort = ['announcements', 'financial-results', 'concall-transcripts', 'investor-presentations', 'annual-reports'];

    const handleItemSelect = (item: AnyItem) => {
        setSelectedItem(item);
        if (activeTab === 'announcements') {
            markAsRead(item.id);
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => { e.preventDefault(); setIsResizing(true); };
    const handleMouseUp = useCallback(() => setIsResizing(false), []);
    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (isResizing && masterPanelRef.current) {
            const rect = masterPanelRef.current.getBoundingClientRect();
            const newWidth = e.clientX - rect.left;
            if (newWidth >= 320 && newWidth <= 600) {
                setMasterPanelWidth(newWidth);
            }
        }
    }, [isResizing]);

    useEffect(() => {
        if (isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing, handleMouseMove, handleMouseUp]);

    const loadMoreDesktopItems = useCallback(() => {
        if (isDesktopLoadingMore || visibleDesktopItems >= items.length) return;
        setIsDesktopLoadingMore(true);
        setTimeout(() => {
            setVisibleDesktopItems(prev => prev + ITEMS_PER_PAGE_DESKTOP);
            setIsDesktopLoadingMore(false);
        }, 300);
    }, [isDesktopLoadingMore, visibleDesktopItems, items.length]);

    useEffect(() => {
        const scrollContainer = masterScrollContainerRef.current;
        if (!scrollContainer) return;
        const observer = new IntersectionObserver(
            (entries) => { if (entries[0]?.isIntersecting) { loadMoreDesktopItems(); } },
            { root: scrollContainer, rootMargin: '0px 0px 200px 0px', threshold: 0 }
        );
        const target = desktopObserverTarget.current;
        if (target) observer.observe(target);
        return () => { if (target) observer.unobserve(target); };
    }, [loadMoreDesktopItems]);

    const desktopItems = useMemo(() => items.slice(0, visibleDesktopItems), [items, visibleDesktopItems]);

    useEffect(() => {
        // Reset selection if the currently selected item is no longer in the filtered list
        if (selectedItem && !items.some(i => i.id === selectedItem.id)) {
            setSelectedItem(null);
        }
    }, [items, selectedItem]);
    
    // Reset selection when tab changes
    useEffect(() => {
        setSelectedItem(null);
    }, [activeTab]);
    
    const isStale = selectedItem && !items.find(i => i.id === selectedItem.id);
    
    const renderDetailPanel = () => {
        if (!selectedItem) {
             return (
                   <div className="flex items-center justify-center h-full text-center text-gray-500 p-4">
                       <p>Select an item from the list to view details.</p>
                   </div>
               );
        }
        
        let itemType: SavedItemType | null = null;
        let title: React.ReactNode = '';
        let metaInfo: React.ReactNode = '';
        let crumbs: ({ name: string; path: string } | null)[] = [];

        switch(activeTab) {
            case 'announcements': {
                itemType = 'ANNOUNCEMENT';
                const ann = selectedItem as AnnouncementItem;
                title = ann.headline;
                metaInfo = <p className="text-sm text-black">{formatDateTimestamp(ann.published_at).date} - {formatDateTimestamp(ann.published_at).time}</p>;
                const categoryInfo = FilterCategoriesData.flatMap(g => g.subCategories).find(s => s.value === ann.category_value);
                crumbs = [
                    { name: 'Market Feed', path: RoutesPath.MARKET_FEED },
                    { name: 'Announcements', path: `${RoutesPath.MARKET_FEED}?tab=announcements` },
                    categoryInfo ? { name: categoryInfo.name, path: `${RoutesPath.CATEGORY_PAGE_BASE}/${ann.category_value}` } : null,
                    { name: ann.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${ann.company.id}` }
                ].filter(Boolean) as { name: string; path: string }[];
                break;
            }
            case 'financial-results':
            case 'concall-transcripts':
            case 'investor-presentations':
            case 'annual-reports': {
                 const fr = selectedItem as any;
                 if (activeTab === 'financial-results') {
                     itemType = 'FINANCIAL_RESULT';
                     title = fr.announcement?.headline || `Financial Results - ${fr.period}`;
                     metaInfo = <p className="text-sm text-black">{formatDateTimestamp(fr.announcement?.published_at).date} - {formatDateTimestamp(fr.announcement?.published_at).time}</p>;
                     crumbs = [
                         { name: 'Market Feed', path: RoutesPath.MARKET_FEED },
                         { name: 'Financial Results', path: `${RoutesPath.MARKET_FEED}?tab=financial-results`},
                         { name: fr.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${fr.company.id}` }
                     ];
                 } else if (activeTab === 'concall-transcripts') {
                     itemType = 'CONCALL_TRANSCRIPT';
                     title = `Concall Transcript - ${fr.period}`;
                     metaInfo = <p className="text-sm text-black">{formatDateTimestamp(fr.date).date} - {formatDateTimestamp(fr.date).time}</p>;
                     crumbs = [
                        { name: 'Market Feed', path: RoutesPath.MARKET_FEED },
                        { name: 'Concall Transcripts', path: `${RoutesPath.MARKET_FEED}?tab=concall-transcripts`},
                        { name: fr.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${fr.company.id}` }
                    ];
                 } else if (activeTab === 'investor-presentations') {
                     itemType = 'INVESTOR_PRESENTATION';
                     title = `Investor Presentation - ${fr.period}`;
                     metaInfo = <p className="text-sm text-black">{formatDateTimestamp(fr.date).date} - {formatDateTimestamp(fr.date).time}</p>;
                     crumbs = [
                        { name: 'Market Feed', path: RoutesPath.MARKET_FEED },
                        { name: 'Investor Presentations', path: `${RoutesPath.MARKET_FEED}?tab=investor-presentations`},
                        { name: fr.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${fr.company.id}` }
                    ];
                 } else { // annual-reports
                     itemType = 'ANNUAL_REPORT';
                     title = `Annual Report - ${fr.financial_year}`;
                     metaInfo = <p className="text-sm text-black">{formatDateTimestamp(fr.date).date}</p>;
                     crumbs = [
                        { name: 'Market Feed', path: RoutesPath.MARKET_FEED },
                        { name: 'Annual Reports', path: `${RoutesPath.MARKET_FEED}?tab=annual-reports`},
                        { name: fr.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${fr.company.id}` }
                    ];
                 }
                 break;
            }
            case 'bulk-block-deals':
            case 'insider-trades': {
                itemType = 'LARGE_DEAL';
                const ld = selectedItem as LargeDeal;
                const transactionText = ld.transaction_type === 'BUY' ? 'bought' : ld.transaction_type === 'SELL' ? 'sold' : 'transacted';
                
                title = `${ld.entity_name} ${transactionText} shares worth ₹${formatNumber(ld.value_cr)} Cr`;
                metaInfo = <p className="text-sm text-black">{formatDateTimestamp(ld.deal_date, 'date').date}</p>;
                
                const tabName = ld.deal_type === 'INSIDER' ? 'Insider Trades' : 'Bulk & Block Deals';
                const tabKey = ld.deal_type === 'INSIDER' ? 'insider-trades' : 'bulk-block-deals';
                
                crumbs.push({ name: 'Market Feed', path: RoutesPath.MARKET_FEED });
                crumbs.push({ name: tabName, path: `${RoutesPath.MARKET_FEED}?tab=${tabKey}` });
                if (ld.investor) {
                    crumbs.push({ name: ld.entity_name, path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${ld.investor.id}` });
                } else {
                    crumbs.push({ name: ld.entity_name, path: `#` });
                }
                crumbs.push({ name: ld.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${ld.company.id}` });
                break;
            }
            case 'corporate-actions': {
                itemType = 'CORPORATE_ACTION';
                const ca = selectedItem as CorporateActionItem;
                title = `Corporate Action: ${ca.action_type}`;
                metaInfo = <p className="text-sm text-black">{formatDateTimestamp(ca.date, 'date').date}</p>;
                crumbs = [
                    { name: 'Market Feed', path: RoutesPath.MARKET_FEED },
                    { name: 'Corporate Actions', path: `${RoutesPath.MARKET_FEED}?tab=corporate-actions`},
                    { name: ca.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${ca.company.id}` }
                ];
                break;
            }
        }
        
        const itemToSave = selectedItem;
        const note = getItemNotes(itemToSave.id, itemType!);
        const showDownload = itemType !== 'LARGE_DEAL' && itemType !== 'CORPORATE_ACTION';

        return (
             <DetailViewPanel
                isBoxed={false}
                breadcrumbs={<Breadcrumbs crumbs={crumbs} />}
                title={title}
                metaInfo={metaInfo}
                note={note}
                actionButtons={
                    <div className="flex items-center space-x-2">
                        <button onClick={() => onSaveToggle(itemToSave, itemType!)} className={actionBtnClass}>
                            {isItemSaved(itemToSave.id, itemType!) ? <IconBookmarkFilled className="w-4 h-4 text-blue-600"/> : <IconBookmark className="w-4 h-4"/>}
                            <span>{isItemSaved(itemToSave.id, itemType!) ? 'Saved' : 'Save'}</span>
                        </button>
                        <button onClick={() => onShareClick(itemToSave, itemType!)} className={actionBtnClass}><IconShare className="w-4 h-4"/><span>Share</span></button>
                        {showDownload && <button onClick={() => onDownloadClick(itemToSave, itemType!)} className={actionBtnClass}><IconDownload className="w-4 h-4"/><span>Download</span></button>}
                    </div>
                }
            >
                <ItemDetailContent item={itemToSave} itemType={itemType!} />
            </DetailViewPanel>
        );
    };

    const renderListItem = (item: AnyItem, isSelected: boolean) => {
        switch (activeTab) {
            case 'announcements':
                return <AnnouncementListItem announcement={item as AnnouncementItem} onClick={handleItemSelect} isSelected={isSelected} isRead={readAnnouncementIds.has(item.id)} />;
            case 'financial-results':
            case 'concall-transcripts':
            case 'investor-presentations':
                return <FinancialResultListItem result={item} onClick={handleItemSelect} isSelected={isSelected} />;
            case 'annual-reports':
                return <AnnualReportListItem report={item as any} onClick={handleItemSelect} isSelected={isSelected} />;
            case 'bulk-block-deals':
            case 'insider-trades':
                return <LargeDealListItem deal={item as LargeDeal} onClick={handleItemSelect} isSelected={isSelected} />;
            case 'corporate-actions':
                return <CorporateActionListItem action={item as CorporateActionItem} onClick={handleItemSelect} isSelected={isSelected} />;
            default: return null;
        }
    };
    
    const actionBtnClass = "flex items-center space-x-2 py-[5px] px-3 rounded border border-[#e5e5e5] bg-white text-xs font-normal cursor-pointer transition-all duration-150 ease text-[#666] hover:bg-gray-100";
    
    return (
        <div className="flex h-full">
            <div ref={masterPanelRef} className="flex flex-col border-r border-gray-200 bg-white relative" style={{ width: `${masterPanelWidth}px` }}>
                <div ref={masterScrollContainerRef} className="overflow-y-auto flex-grow announcement-pane-scroll">
                    {tabsWithMasterSort.includes(activeTab) && (
                        <div className="p-4 border-b border-gray-200">
                           <SortDropdown options={sortOptions} value={masterSort} onChange={setMasterSort} />
                        </div>
                    )}
                    {desktopItems.length > 0 ? (
                        <>
                            {desktopItems.map((item) => renderListItem(item, selectedItem?.id === item.id))}
                            <div ref={desktopObserverTarget} />
                        </>
                    ) : ( <div className="p-8 text-center text-gray-500"><p>No data found.</p></div> )}
                    {isDesktopLoadingMore && ( <div className="flex justify-center items-center py-4"><IconLoader className="w-6 h-6 animate-spin text-gray-400" /></div> )}
                </div>
                <div onMouseDown={handleMouseDown} className="absolute top-0 right-0 h-full w-2 cursor-col-resize z-10 group"><div className="w-px h-full bg-transparent group-hover:bg-gray-300 mx-auto transition-colors"></div></div>
            </div>
            <div className="flex-1 overflow-y-auto bg-white announcement-pane-scroll">
               {isStale ? (
                   <div className="flex items-center justify-center h-full text-center text-gray-500 p-4">
                       <IconLoader className="w-8 h-8 animate-spin text-blue-500" />
                   </div>
               ) : (
                renderDetailPanel()
               )}
            </div>
        </div>
    );
};


// --- Main Page Component ---

const MarketDataPage: React.FC = () => {
    const { 
        selectedWatchlistFilters, watchlists, selectedMarketCapFilters, sectorFilters,
        isItemSaved,
        getItemNotes,
        customStartDate, customEndDate, dateRangeError,
        appliedManualMarketCapFilter, appliedManualSalesGrowthFilter, appliedManualProfitGrowthFilter,
        selectedSalesGrowthFilters, selectedProfitGrowthFilters,
        selectedCompanyFilters,
        setDataSourceForCounts,
        marketDataTabCounts,
    } = useAppContext();
    const { openSaveModal, openUnsaveModal, SaveActionModals } = useSaveAction();
    const pageRef = useRef<HTMLDivElement>(null);

    const [searchParams, setSearchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState<string>(searchParams.get('tab') || TABS_CONFIG_MARKET_FEED[0].key);
    const [masterSort, setMasterSort] = useState('latest');

    // --- Mobile Infinite Scroll State ---
    const [visibleMobileItems, setVisibleMobileItems] = useState(ITEMS_PER_PAGE_MOBILE);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const observerTarget = useRef<HTMLDivElement | null>(null);
    const mainScrollRef = useRef<HTMLElement | null>(null);
    const [readAnnouncementIds, setReadAnnouncementIds] = useState<Set<number>>(new Set());
    const markAsRead = useCallback((id: number) => {
      setReadAnnouncementIds(prev => {
        if (prev.has(id)) return prev;
        const newSet = new Set(prev);
        newSet.add(id);
        return newSet;
      });
    }, []);
    
    useEffect(() => {
        mainScrollRef.current = document.querySelector('main');
    }, []);

    useEffect(() => {
        const tab = searchParams.get('tab');
        if (tab) setActiveTab(tab);
    }, [searchParams]);

    const handleTabClick = (tabKey: string) => {
        setSearchParams({ tab: tabKey });
        setCurrentPage(1);
        setMasterSort('latest');
    };

    const [selectedItem, setSelectedItem] = useState<{ item: AnyItem; type: SavedItemType } | null>(null);
    const [isPanelVisible, setPanelVisible] = useState(false);
    
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [currentPage, setCurrentPage] = useState(1);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        pageRef.current?.closest('main')?.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    const requestSort = (key: string | string[]) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && JSON.stringify(sortConfig.key) === JSON.stringify(key) && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
        setCurrentPage(1); // Reset to first page on sort
    };

    const augmentedData = useMemo(() => {
        const hydrate = (item: any, type: SavedItemType) => ({
            ...item,
            isSaved: isItemSaved(item.id, type),
            notes: getItemNotes(item.id, type)
        });

        return {
            announcements: rawMockAnnouncements.map(item => hydrate(item, 'ANNOUNCEMENT')),
            financialResults: mockFinancialResults.map(item => ({ 
                ...hydrate(item, 'FINANCIAL_RESULT'),
                sales_yoy: calculateGrowth(item.sales_current, item.sales_previous_year_period), 
                pat_yoy: calculateGrowth(item.pat_current, item.pat_previous_year_period) 
            })),
            concallTranscripts: mockConcallTranscripts.map(item => {
                const financials = getFinancialsForPeriod(item.company_id, item.period);
                return { 
                    ...hydrate(item, 'CONCALL_TRANSCRIPT'), 
                    announcement: { 
                        id: -1, company_id: item.company_id, company: item.company, source_url: item.source_url, 
                        headline: `Concall Transcript - ${item.period}`, category_value: 'CONCALL_TRANSCRIPT', 
                        ai_summary: item.ai_summary, ai_sentiment: Sentiment.Neutral, published_at: item.date 
                    },
                    sales_yoy: financials ? calculateGrowth(financials.sales_current, financials.sales_previous_year_period) : null, 
                    pat_yoy: financials ? calculateGrowth(financials.pat_current, financials.pat_previous_year_period) : null,
                    sales_current: financials?.sales_current,
                    sales_previous_quarter: financials?.sales_previous_quarter,
                    sales_previous_year_period: financials?.sales_previous_year_period,
                    pat_current: financials?.pat_current,
                    pat_previous_quarter: financials?.pat_previous_quarter,
                    pat_previous_year_period: financials?.pat_previous_year_period
                };
            }),
            investorPresentations: mockInvestorPresentations.map(item => {
                const financials = getFinancialsForPeriod(item.company_id, item.period);
                return { 
                    ...hydrate(item, 'INVESTOR_PRESENTATION'), 
                    announcement: { 
                        id: -1, company_id: item.company_id, company: item.company, source_url: item.source_url, 
                        headline: `Investor Presentation - ${item.period}`, category_value: 'INVESTOR_PRESENTATION', 
                        ai_summary: item.ai_summary, ai_sentiment: Sentiment.Neutral, published_at: item.date 
                    },
                    sales_yoy: financials ? calculateGrowth(financials.sales_current, financials.sales_previous_year_period) : null, 
                    pat_yoy: financials ? calculateGrowth(financials.pat_current, financials.pat_previous_year_period) : null,
                    sales_current: financials?.sales_current,
                    sales_previous_quarter: financials?.sales_previous_quarter,
                    sales_previous_year_period: financials?.sales_previous_year_period,
                    pat_current: financials?.pat_current,
                    pat_previous_quarter: financials?.pat_previous_quarter,
                    pat_previous_year_period: financials?.pat_previous_year_period
                };
            }),
            annualReports: mockAnnualReports.map(item => ({
                ...hydrate(item, 'ANNUAL_REPORT'),
                sales_yoy: calculateGrowth(item.sales_current_year, item.sales_previous_year), 
                pat_yoy: calculateGrowth(item.pat_current_year, item.pat_previous_year) 
            })),
            largeDeals: mockLargeDeals.map(item => hydrate(item, 'LARGE_DEAL')),
            corporateActions: mockCorporateActionItems.map(item => hydrate(item, 'CORPORATE_ACTION')),
        };
    }, [isItemSaved, getItemNotes]);
    
    useEffect(() => {
      const getSourceData = () => {
          switch (activeTab) {
              case 'announcements': return augmentedData.announcements;
              case 'financial-results': return augmentedData.financialResults;
              case 'concall-transcripts': return augmentedData.concallTranscripts;
              case 'investor-presentations': return augmentedData.investorPresentations;
              case 'annual-reports': return augmentedData.annualReports;
              case 'bulk-block-deals': return augmentedData.largeDeals.filter(d => d.deal_type === 'BULK' || d.deal_type === 'BLOCK');
              case 'insider-trades': return augmentedData.largeDeals.filter(d => d.deal_type === 'INSIDER');
              case 'corporate-actions': return augmentedData.corporateActions;
              default: return [];
          }
      };
      setDataSourceForCounts(getSourceData());
    }, [activeTab, setDataSourceForCounts, augmentedData]);

    const filteredData = useMemo(() => {
        const getSourceData = () => {
            switch (activeTab) {
                case 'announcements': return augmentedData.announcements;
                case 'financial-results': return augmentedData.financialResults;
                case 'concall-transcripts': return augmentedData.concallTranscripts;
                case 'investor-presentations': return augmentedData.investorPresentations;
                case 'annual-reports': return augmentedData.annualReports;
                case 'bulk-block-deals': return augmentedData.largeDeals.filter(d => d.deal_type === 'BULK' || d.deal_type === 'BLOCK');
                case 'insider-trades': return augmentedData.largeDeals.filter(d => d.deal_type === 'INSIDER');
                case 'corporate-actions': return augmentedData.corporateActions;
                default: return [];
            }
        };
        let items = getSourceData() as (AnyItem & {sales_yoy?: number | null, pat_yoy?: number | null})[];

        if (selectedWatchlistFilters.length > 0) {
            const companyIdsInWatchlists = new Set(watchlists.filter(wl => selectedWatchlistFilters.includes(wl.id)).flatMap(wl => wl.companies));
            items = items.filter(item => 'company_id' in item && companyIdsInWatchlists.has(item.company_id));
        }

        if (appliedManualMarketCapFilter) {
            const { min, max } = appliedManualMarketCapFilter;
            items = items.filter(item => {
                const marketCap = getNestedValue(item, ['company', 'market_cap_cr']);
                if (marketCap === undefined || marketCap === null) return false;
                const minOk = min === null || marketCap >= min;
                const maxOk = max === null || marketCap < max;
                return minOk && maxOk;
            });
        } else if (selectedMarketCapFilters.length > 0) {
            items = items.filter(item => {
                if (!('company' in item)) return false;
                const marketCap = item.company.market_cap_cr;
                if (marketCap === undefined || marketCap === null) return false;
                return selectedMarketCapFilters.some(range => {
                    const { min, max } = range.value;
                    const minOk = min === null || marketCap >= min;
                    const maxOk = max === null || marketCap < max;
                    return minOk && maxOk;
                });
            });
        }
        
        const checkedSectors = new Set(sectorFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
        if (checkedSectors.size > 0) {
            items = items.filter(item => 'company' in item && item.company.sector && checkedSectors.has(item.company.sector));
        }

        if (appliedManualSalesGrowthFilter) {
            const { min, max } = appliedManualSalesGrowthFilter;
            items = items.filter(item => {
                const growth = item.sales_yoy;
                if (growth === undefined || growth === null) return false;
                const minOk = min === null || growth >= min;
                const maxOk = max === null || growth < max;
                return minOk && maxOk;
            });
        } else if (selectedSalesGrowthFilters.length > 0) {
            items = items.filter(item => {
                const growth = item.sales_yoy;
                if (growth === undefined || growth === null) return false;
                return selectedSalesGrowthFilters.some(range => {
                    const { min, max } = range.value;
                    const minOk = min === null || growth >= min;
                    const maxOk = max === null || growth < max;
                    return minOk && maxOk;
                });
            });
        }
        
        if (appliedManualProfitGrowthFilter) {
            const { min, max } = appliedManualProfitGrowthFilter;
            items = items.filter(item => {
                const growth = item.pat_yoy;
                if (growth === undefined || growth === null) return false;
                const minOk = min === null || growth >= min;
                const maxOk = max === null || growth < max;
                return minOk && maxOk;
            });
        } else if (selectedProfitGrowthFilters.length > 0) {
            items = items.filter(item => {
                const growth = item.pat_yoy;
                if (growth === undefined || growth === null) return false;
                return selectedProfitGrowthFilters.some(range => {
                    const { min, max } = range.value;
                    const minOk = min === null || growth >= min;
                    const maxOk = max === null || growth < max;
                    return minOk && maxOk;
                });
            });
        }

        if (!dateRangeError && activeTab !== 'corporate-actions') {
            const filterStartDate = new Date(customStartDate);
            filterStartDate.setHours(0, 0, 0, 0);
            const filterEndDate = new Date(customEndDate);
            filterEndDate.setHours(23, 59, 59, 999);

            items = items.filter(item => {
                let dateKey: string;
                switch (activeTab) {
                    case 'announcements': dateKey = 'published_at'; break;
                    case 'financial-results': dateKey = 'announcement.published_at'; break;
                    case 'bulk-block-deals':
                    case 'insider-trades': 
                        dateKey = 'deal_date'; break;
                    default: dateKey = 'date';
                }
                const itemDateStr = getNestedValue(item, dateKey);
                if (!itemDateStr) return false;
                const itemDate = new Date(itemDateStr);
                return itemDate >= filterStartDate && itemDate <= filterEndDate;
            });
        }

        if (selectedCompanyFilters.length > 0) {
          const companyIds = new Set(selectedCompanyFilters.map(c => c.id));
          items = items.filter(item => {
              const company = getNestedValue(item, 'company');
              return company && companyIds.has(company.id);
          });
        }

        return items;

    }, [
        activeTab, augmentedData, selectedWatchlistFilters, watchlists, selectedMarketCapFilters, 
        sectorFilters, customStartDate, customEndDate, dateRangeError,
        appliedManualMarketCapFilter, appliedManualSalesGrowthFilter, appliedManualProfitGrowthFilter,
        selectedSalesGrowthFilters, selectedProfitGrowthFilters, selectedCompanyFilters,
    ]);

    const sortOptions = useMemo(() => {
        const baseOptions = [
            { value: 'latest', label: 'Latest' },
            { value: 'mcap_desc', label: 'Market Cap: High to Low' },
            { value: 'mcap_asc', label: 'Market Cap: Low to High' },
        ];
        
        const growthOptions = [
            { value: 'revenue_growth_desc', label: 'Revenue Growth: High to Low' },
            { value: 'revenue_growth_asc', label: 'Revenue Growth: Low to High' },
            { value: 'pat_growth_desc', label: 'PAT Growth: High to Low' },
            { value: 'pat_growth_asc', label: 'PAT Growth: Low to High' },
        ];

        const annualReportSpecificOptions = [
            { value: 'fy_desc', label: 'Financial Year (Newest)' }
        ];

        const tabsWithGrowth = ['financial-results', 'concall-transcripts', 'investor-presentations', 'annual-reports'];

        if (activeTab === 'announcements') {
            return [
                ...baseOptions,
                { value: 'company_asc', label: 'Company Name (A-Z)' },
                { value: 'company_za', label: 'Company Name (Z-A)' },
                { value: 'category_asc', label: 'Category (A-Z)' },
                { value: 'category_za', label: 'Category (Z-A)' },
            ]
        }
        if (tabsWithGrowth.includes(activeTab)) {
            if (activeTab === 'annual-reports') {
                return [...baseOptions, ...growthOptions, ...annualReportSpecificOptions];
            }
            return [...baseOptions, ...growthOptions];
        }
        
        return [
            { value: 'latest', label: 'Latest' },
            { value: 'company_asc', label: 'Company Name (A-Z)' },
            ...baseOptions.slice(1)
        ];
    }, [activeTab]);

    const getDateField = useCallback((item: AnyItem, tab: string) => {
        switch (tab) {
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
            default: return (item as any).date || (item as any).published_at || (item as any).deal_date;
        }
    }, []);
    
    const sortedData = useMemo(() => {
        const desktopMasterDetailTabs = ['announcements', 'financial-results', 'concall-transcripts', 'investor-presentations', 'annual-reports', 'bulk-block-deals', 'insider-trades', 'corporate-actions'];
        const data = [...filteredData];
        if (desktopMasterDetailTabs.includes(activeTab)) {
            data.sort((a, b) => {
                const handleNulls = (valA: number | null | undefined, valB: number | null | undefined, direction: 'asc' | 'desc') => {
                    const asc = direction === 'asc';
                    if (valA === null || valA === undefined) return 1;
                    if (valB === null || valB === undefined) return -1;
                    if (valA < valB) return asc ? -1 : 1;
                    if (valA > valB) return asc ? 1 : -1;
                    return 0;
                };

                switch (masterSort) {
                    case 'company_asc':
                        return (a as any).company.company_name.localeCompare((b as any).company.company_name);
                    case 'company_za':
                        return (b as any).company.company_name.localeCompare((a as any).company.company_name);
                    case 'category_asc':
                        return (a as AnnouncementItem).category_value.localeCompare((b as AnnouncementItem).category_value);
                    case 'category_za':
                        return (b as AnnouncementItem).category_value.localeCompare((a as AnnouncementItem).category_value);
                    case 'mcap_desc':
                        return ((b as any).company.market_cap_cr || 0) - ((a as any).company.market_cap_cr || 0);
                    case 'mcap_asc':
                        return ((a as any).company.market_cap_cr || 0) - ((b as any).company.market_cap_cr || 0);
                    case 'revenue_growth_desc':
                        return handleNulls((b as any).sales_yoy, (a as any).sales_yoy, 'desc');
                    case 'revenue_growth_asc':
                        return handleNulls((a as any).sales_yoy, (b as any).sales_yoy, 'asc');
                    case 'pat_growth_desc':
                        return handleNulls((b as any).pat_yoy, (a as any).pat_yoy, 'desc');
                    case 'pat_growth_asc':
                        return handleNulls((a as any).pat_yoy, (b as any).pat_yoy, 'asc');
                    case 'fy_desc':
                        if (activeTab === 'annual-reports') {
                            return (b as AnnualReport).financial_year.localeCompare((a as AnnualReport).financial_year);
                        }
                        return 0;
                    case 'latest':
                    default:
                        try {
                            const dateA = new Date(getDateField(a, activeTab));
                            const dateB = new Date(getDateField(b, activeTab));
                            if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) return 0;
                            return dateB.getTime() - dateA.getTime();
                        } catch (e) {
                            return 0;
                        }
                }
            });
        }
        return data;
    }, [filteredData, masterSort, activeTab, getDateField]);


    useEffect(() => {
        setCurrentPage(1);
        setVisibleMobileItems(ITEMS_PER_PAGE_MOBILE);
        setIsLoadingMore(false);
    }, [sortedData]);

    const paginatedData = useMemo(() => {
        return sortedData.slice((currentPage - 1) * ITEMS_PER_PAGE_DESKTOP, currentPage * ITEMS_PER_PAGE_DESKTOP);
    }, [sortedData, currentPage]);
    const totalPages = Math.ceil(sortedData.length / ITEMS_PER_PAGE_DESKTOP);

    const mobileData = useMemo(() => {
        return sortedData.slice(0, visibleMobileItems);
    }, [sortedData, visibleMobileItems]);

    const loadMoreItems = useCallback(() => {
        if (isLoadingMore || visibleMobileItems >= sortedData.length) return;
        setIsLoadingMore(true);
        setTimeout(() => {
            setVisibleMobileItems(prev => prev + ITEMS_PER_PAGE_MOBILE);
            setIsLoadingMore(false);
        }, 500);
    }, [isLoadingMore, visibleMobileItems, sortedData.length]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0] && entries[0].isIntersecting) {
                    loadMoreItems();
                }
            },
            {
                root: mainScrollRef.current,
                rootMargin: '0px 0px 1000px 0px',
                threshold: 0,
            }
        );
        const target = observerTarget.current;
        if (target) {
            observer.observe(target);
        }
        return () => {
            if (target) {
                observer.unobserve(target);
            }
        };
    }, [loadMoreItems]);

    const handleRowClick = useCallback((item: AnyItem, itemType: SavedItemType) => { setSelectedItem({ item, type: itemType }); setPanelVisible(true); }, []);
    
    const handleSaveToggle = (item: AnyItem, itemType: SavedItemType) => {
        if (isItemSaved(item.id, itemType)) {
            openUnsaveModal(item, itemType);
        } else {
            openSaveModal(item, itemType);
        }
    };
    
    const handlePanelSave = useCallback((item: AnyItem, itemType: SavedItemType) => {
        if (isItemSaved(item.id, itemType)) {
            openUnsaveModal(item, itemType);
        } else {
            openSaveModal(item, itemType);
        }
    }, [isItemSaved, openSaveModal, openUnsaveModal]);
    
    const handleShareClick = (item: AnyItem, itemType: SavedItemType) => alert(`Sharing mock for ${itemType}: ID ${item.id}`);
    const handleDownloadClick = (item: AnyItem, itemType: SavedItemType) => alert(`Downloading mock for ${itemType}: ID ${item.id}`);
    
    return (
        <div ref={pageRef} className="h-full flex flex-col">
            <div className="border-b border-gray-200 pb-4 px-4 lg:px-0">
                <nav className="hidden lg:flex items-center space-x-2">
                    {TABS_CONFIG_MARKET_FEED.map(({ key, name }) => {
                        const count = marketDataTabCounts[key];
                        const isActive = activeTab === key;
                        return (
                            <button
                                key={key}
                                onClick={() => handleTabClick(key)}
                                className={`inline-flex items-center space-x-2 rounded-md border px-3 py-1.5 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 ${
                                    isActive
                                        ? 'bg-white border-gray-300 shadow-sm text-gray-800'
                                        : 'border-transparent text-gray-500 hover:bg-gray-100'
                                }`}
                            >
                                <span>{name}</span>
                                {count != null && key !== 'corporate-actions' && (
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
                {(() => {
                    if (sortedData.length === 0) {
                        return <EmptyStateWithDateFilter message="No data available for the selected filters." />;
                    }
                    
                    const renderInfiniteScrollFooter = () => (
                        <>
                            {isLoadingMore && (
                                <div className="py-4 flex justify-center items-center">
                                    <IconLoader className="w-6 h-6 animate-spin text-gray-500" />
                                </div>
                            )}
                            <div ref={observerTarget}></div>
                            {!isLoadingMore && visibleMobileItems >= sortedData.length && sortedData.length > 0 && (
                                <EndOfFeed />
                            )}
                        </>
                    );

                    return (
                        <>
                            <div className="hidden lg:flex h-full">
                                <DesktopMasterDetailView
                                    items={sortedData as any}
                                    activeTab={activeTab}
                                    onSaveToggle={handleSaveToggle}
                                    onShareClick={handleShareClick}
                                    onDownloadClick={handleDownloadClick}
                                    masterSort={masterSort}
                                    setMasterSort={setMasterSort}
                                    sortOptions={sortOptions}
                                    readAnnouncementIds={readAnnouncementIds}
                                    markAsRead={markAsRead}
                                />
                            </div>
                            <div className="lg:hidden bg-gray-50 p-2">
                                <div className="space-y-2">
                                    {mobileData.map((item) => {
                                        if (activeTab === 'announcements') return <AnnouncementCard key={item.id} announcement={item as AnnouncementItem} isRead={readAnnouncementIds.has(item.id)} onClick={(item) => handleRowClick(item, 'ANNOUNCEMENT')} onSaveToggle={(item) => handleSaveToggle(item, 'ANNOUNCEMENT')} onShare={(item) => handleShareClick(item, 'ANNOUNCEMENT')} onDownload={(item) => handleDownloadClick(item, 'ANNOUNCEMENT')} />;
                                        if (activeTab === 'annual-reports') return <AnnualReportCard key={item.id} report={item as any} onClick={(res) => handleRowClick(res, 'ANNUAL_REPORT')} onSaveToggle={(res) => handleSaveToggle(res, 'ANNUAL_REPORT')} onShare={(res) => handleShareClick(res, 'ANNUAL_REPORT')} onDownload={(res) => handleDownloadClick(res, 'ANNUAL_REPORT')} />
                                        if (activeTab === 'bulk-block-deals' || activeTab === 'insider-trades') return <LargeDealCard key={item.id} deal={item as LargeDeal} isInsider={activeTab === 'insider-trades'} onClick={(deal) => handleRowClick(deal, 'LARGE_DEAL')} onSaveToggle={(deal) => handleSaveToggle(deal, 'LARGE_DEAL')} onShare={(deal) => handleShareClick(deal, 'LARGE_DEAL')} />
                                        if (activeTab === 'corporate-actions') return <CorporateActionCard key={item.id} action={item as CorporateActionItem} onClick={(action) => handleRowClick(action, 'CORPORATE_ACTION')} onSaveToggle={(action) => handleSaveToggle(action, 'CORPORATE_ACTION')} onShare={(action) => handleShareClick(action, 'CORPORATE_ACTION')} />
                                        const itemType: SavedItemType = activeTab === 'financial-results' ? 'FINANCIAL_RESULT' : activeTab === 'concall-transcripts' ? 'CONCALL_TRANSCRIPT' : 'INVESTOR_PRESENTATION';
                                        return <FinancialResultCard key={item.id} result={item as any} onClick={(res) => handleRowClick(res, itemType)} onSaveToggle={(res) => handleSaveToggle(res, itemType)} onShare={(res) => handleShareClick(res, itemType)} onDownload={(res) => handleDownloadClick(res, itemType)} />
                                    })}
                                </div>
                                {renderInfiniteScrollFooter()}
                            </div>
                        </>
                    );
                })()}
            </div>
             {totalPages > 1 && !['announcements', 'financial-results', 'concall-transcripts', 'investor-presentations', 'annual-reports', 'bulk-block-deals', 'insider-trades', 'corporate-actions'].includes(activeTab) && (
                <div className="hidden lg:flex mt-auto py-2 justify-end border-t border-gray-200">
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
                </div>
            )}
            <DetailsSidePanel item={selectedItem?.item} itemType={selectedItem?.type} isVisible={isPanelVisible} onClose={() => setPanelVisible(false)} onSave={handlePanelSave} onShare={handleShareClick} onDownload={handleDownloadClick} />
            <SaveActionModals />
        </div>
    );
};

export default MarketDataPage;
