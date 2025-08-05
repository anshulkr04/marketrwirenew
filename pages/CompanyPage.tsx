import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useParams, Navigate, useSearchParams, Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import {
    Company, StockPrice, AnyItem, SavedItemType, SavedItemContent, AnnouncementItem,
    FinancialResult, ConcallTranscript, InvestorPresentation, AnnualReport, LargeDeal, Sentiment, Watchlist
} from '../types';
import {
    mockCompanies, mockStockPrice, mockAnnouncements, mockFinancialResults, mockConcallTranscripts,
    mockInvestorPresentations, mockAnnualReports, mockLargeDeals
} from '../services/mockData';
import {
    IconCheck, IconPlus, IconBookmark, IconBookmarkFilled, IconShare, IconDownload,
    IconX, RoutesPath, IconCalendar, IconChevronDown, IconChevronUp, IconListDetails, IconUsers, IconChartBar,
    IconBrandWhatsapp, IconMail, IconBellOff, IconSelector, IconLoader
} from '../constants';
import Button from '../components/ui/Button';
import Pagination from '../components/ui/Pagination';
import DetailsSidePanel, { ItemDetailContent, Breadcrumbs } from '../components/ui/DetailsSidePanel';
import AboutPanel from '../components/ui/AboutPanel';
import LargeDealsTable from '../components/tables/LargeDealsTable';
import { useSaveAction } from '../hooks/useSaveAction';
import { FilterCategoriesData } from '../constants';
import DetailViewPanel from '../components/ui/DetailViewPanel';
import AnnouncementCard from '../components/cards/AnnouncementCard';


const ITEMS_PER_PAGE = 10;
const ANNOUNCEMENTS_PER_PAGE_DESKTOP = 20;

type SortConfig = { key: string | string[]; direction: 'ascending' | 'descending' } | null;

// --- Helper Functions ---
const getNestedValue = (obj: any, path: string | string[]): any => {
    if (typeof path === 'string') path = path.split('.');
    return path.reduce((acc, part) => acc && acc[part], obj);
};

const formatDateTimestamp = (isoDateString?: string, format: 'date' | 'datetime' = 'datetime') => {
    if (!isoDateString) return { date: 'N/A', time: '' };
    try {
        const d = new Date(isoDateString);
        if (isNaN(d.getTime())) return { date: 'Invalid Date', time: '' };
        
        const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        if (format === 'date') return { date: datePart, time: '' };

        const timePart = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
        return { date: datePart, time: timePart + ' IST' };
    } catch(e) {
        return { date: 'N/A', time: '' };
    }
};

const calculateGrowth = (current?: number, previous?: number): number | null => {
    if (current === undefined || previous === undefined || previous === null || current === null || previous === 0) return null;
    return ((current - previous) / Math.abs(previous)) * 100;
};

const formatGrowth = (growthPercent: number | null) => {
    if (growthPercent === null) return <span className="text-gray-400 font-normal">N/A</span>;
    const color = growthPercent >= 0 ? 'text-green-600' : 'text-red-600';
    return <span className={`${color} font-medium`}>{growthPercent.toFixed(2)}%</span>;
};

const SortableHeaderCell: React.FC<{
    title: string;
    sortKey: string | string[];
    sortConfig: SortConfig;
    requestSort: (key: string | string[]) => void;
    className?: string;
    align?: 'left' | 'right' | 'center';
    colSpan?: number;
    rowSpan?: number;
}> = ({ title, sortKey, sortConfig, requestSort, className = '', align = 'left', ...props }) => {
    const isSorted = JSON.stringify(sortConfig?.key) === JSON.stringify(sortKey);
    const direction = isSorted ? sortConfig.direction : undefined;
    const textAlignClass = `text-${align}`;

    return (
        <th scope="col" className={`align-bottom px-2 py-3 ${className}`} {...props}>
            <button
                onClick={() => requestSort(sortKey)}
                className="flex items-center space-x-1 text-xs font-medium text-gray-500 uppercase tracking-wider group w-full"
            >
                <span className={`${textAlignClass} flex-1`}>{title}</span>
                {direction === 'ascending' ? (
                    <IconChevronUp className="w-4 h-4 text-blue-600" />
                ) : direction === 'descending' ? (
                    <IconChevronDown className="w-4 h-4 text-blue-600" />
                ) : (
                    <IconSelector className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                )}
            </button>
        </th>
    );
};

// --- Watchlist Dropdown Component ---
const WatchlistDropdown: React.FC<{ company: Company }> = ({ company }) => {
    const { watchlists, setWatchlists } = useAppContext();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const companyWatchlists = useMemo(() => {
        return watchlists.filter(wl => wl.companies.includes(company.id));
    }, [watchlists, company.id]);

    const handleToggleWatchlist = (watchlistId: number) => {
        setWatchlists(prevWatchlists =>
            prevWatchlists.map(wl => {
                if (wl.id === watchlistId) {
                    const companies = new Set(wl.companies);
                    if (companies.has(company.id)) {
                        companies.delete(company.id);
                    } else {
                        companies.add(company.id);
                    }
                    return { ...wl, companies: Array.from(companies) };
                }
                return wl;
            })
        );
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const getWatchlistIcon = (wl: Watchlist) => {
        switch (wl.alert_preference) {
            case 'instant': return <IconBrandWhatsapp className="w-4 h-4 text-green-600 flex-shrink-0" />;
            case 'daily': return <IconMail className="w-4 h-4 text-blue-600 flex-shrink-0" />;
            default: return <IconBellOff className="w-4 h-4 text-gray-500 flex-shrink-0" />;
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <Button 
                variant={companyWatchlists.length > 0 ? 'secondary' : 'primary'}
                size="sm"
                onClick={() => setIsOpen(!isOpen)}
                leftIcon={companyWatchlists.length > 0 ? <IconCheck className="w-4 h-4" /> : <IconPlus className="w-4 h-4" />}
                rightIcon={<IconChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
                className="!py-1"
            >
                {companyWatchlists.length > 0 ? `In ${companyWatchlists.length} Watchlist${companyWatchlists.length > 1 ? 's' : ''}` : 'Add to Watchlist'}
            </Button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <div className="px-3 py-2 text-xs text-gray-500 font-semibold">Add to / Remove from</div>
                    {watchlists.map(wl => (
                        <label key={wl.id} className="flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
                            <input
                                type="checkbox"
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 focus:ring-offset-0"
                                checked={wl.companies.includes(company.id)}
                                onChange={() => handleToggleWatchlist(wl.id)}
                            />
                            {getWatchlistIcon(wl)}
                            <span className="flex-grow">{wl.name}</span>
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
};


// --- Tab Content Components ---

const OverviewTab: React.FC<{ company: Company; onReadMore: () => void; handleRowClick: (item: AnyItem, type: SavedItemType) => void; setSearchParams: Function; }> = ({ company, onReadMore, handleRowClick, setSearchParams }) => {

    const announcements = useMemo(() => mockAnnouncements.filter(a => a.company_id === company.id).slice(0, 5), [company.id]);
    const quarterlyResults = useMemo(() => mockFinancialResults.filter(r => r.company_id === company.id && r.period.startsWith('Q')), [company.id]);
    
    return (
        <div className="p-6 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg border">
                    <h3 className="text-base font-semibold text-gray-800 mb-3">Key Metrics</h3>
                    <div className="space-y-2 text-sm">
                        <p><span className="font-medium text-gray-600">Market Cap:</span> ₹{company.market_cap_cr?.toLocaleString('en-IN')} Cr</p>
                        {company.nse_code && <p><span className="font-medium text-gray-600">NSE:</span> {company.nse_code}</p>}
                        {company.bse_code && <p><span className="font-medium text-gray-600">BSE:</span> {company.bse_code}</p>}
                        <p><span className="font-medium text-gray-600">Sector:</span> {company.sector?.replace(/_/g, ' ')}</p>
                        <p><span className="font-medium text-gray-600">Industry:</span> {company.industry}</p>
                    </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border">
                     <h3 className="text-base font-semibold text-gray-800 mb-2">About {company.company_name}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed max-h-24 overflow-hidden text-ellipsis">
                        {company.profile ? `${company.profile.split('\n')[0]}` : 'No profile available.'}
                    </p>
                    <div className="mt-2">
                         {company.profile &&
                            <button onClick={onReadMore} className="text-sm font-semibold text-blue-600 hover:underline">Read More &rarr;</button>
                        }
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Price Chart</h3>
                <div className="bg-gray-100 border rounded-lg h-80 flex items-center justify-center text-gray-500">
                    Interactive Price Chart Placeholder
                </div>
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">Latest Announcements</h3>
                        <Button variant="secondary" size="sm" onClick={() => setSearchParams({tab: 'announcements'})}>View All</Button>
                    </div>
                    <div className="space-y-2">
                        {announcements.map(ann => (
                            <div key={ann.id} onClick={() => handleRowClick(ann, 'ANNOUNCEMENT')} className="p-2 border-b cursor-pointer hover:bg-gray-50 rounded">
                                <p className="text-sm text-gray-800 font-medium">{ann.headline}</p>
                                <p className="text-xs text-gray-500">{formatDateTimestamp(ann.published_at, 'date').date}</p>
                            </div>
                        ))}
                    </div>
                </div>

                 <div>
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-semibold text-gray-800">Financials & Docs</h3>
                         <Button variant="secondary" size="sm" onClick={() => setSearchParams({tab: 'financials-and-docs'})}>View All</Button>
                    </div>
                    <div className="border rounded-md">
                         <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-2 py-2 text-left font-medium text-gray-500">Period</th>
                                    <th className="px-2 py-2 text-right font-medium text-gray-500">Sales (YoY)</th>
                                    <th className="px-2 py-2 text-right font-medium text-gray-500">PAT (YoY)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quarterlyResults.slice(0, 5).map(res => (
                                    <tr key={res.id} className="border-b">
                                        <td className="px-2 py-2">{res.period}</td>
                                        <td className="px-2 py-2 text-right">{formatGrowth(calculateGrowth(res.sales_current, res.sales_previous_year_period))}</td>
                                        <td className="px-2 py-2 text-right">{formatGrowth(calculateGrowth(res.pat_current, res.pat_previous_year_period))}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const FinancialsDocsTable: React.FC<{ 
    company: Company;
    onViewDocument: (item: AnyItem, type: SavedItemType) => void 
}> = ({ company, onViewDocument }) => {
    
    const financialResults = useMemo(() => mockFinancialResults.filter(r => r.company_id === company.id).sort((a,b) => new Date(b.announcement.published_at).getTime() - new Date(a.announcement.published_at).getTime()), [company.id]);
    const concallTranscripts = useMemo(() => mockConcallTranscripts.filter(c => c.company_id === company.id), [company.id]);
    const investorPresentations = useMemo(() => mockInvestorPresentations.filter(p => p.company_id === company.id), [company.id]);

    const dataWithDocs = useMemo(() => {
        return financialResults.map(result => ({
            result,
            concall: concallTranscripts.find(c => c.period === result.period),
            presentation: investorPresentations.find(p => p.period === result.period)
        }));
    }, [financialResults, concallTranscripts, investorPresentations]);

    if (dataWithDocs.length === 0) {
        return <div className="text-center py-10 text-gray-500">No financial documents available.</div>;
    }

    return (
        <table className="min-w-full divide-y divide-gray-200 border-t border-b">
            <thead className="bg-gray-50">
                <tr>
                    <th rowSpan={2} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase align-bottom border-b-2 border-gray-200">Period</th>
                    <th colSpan={3} className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase border-b-2 border-gray-200">Sales (CR)</th>
                    <th colSpan={3} className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase border-b-2 border-gray-200">PAT (CR)</th>
                    <th rowSpan={2} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase align-bottom border-b-2 border-gray-200">Date</th>
                    <th rowSpan={2} className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase align-bottom border-b-2 border-gray-200">Documents</th>
                </tr>
                <tr>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase bg-gray-50 border-t whitespace-nowrap">Current Q</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase bg-gray-50 border-t whitespace-nowrap">Prev. Year Q</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase bg-gray-50 border-t">YoY %</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase bg-gray-50 border-t whitespace-nowrap">Current Q</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase bg-gray-50 border-t whitespace-nowrap">Prev. Year Q</th>
                    <th className="px-2 py-2 text-right text-xs font-medium text-gray-500 uppercase bg-gray-50 border-t">YoY %</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {dataWithDocs.map(({ result, concall, presentation }) => {
                    const { date } = formatDateTimestamp(result.announcement.published_at, 'date');
                    return (
                        <tr key={result.id} className="hover:bg-gray-50/50">
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-800">{result.period}</td>
                            
                            <td className="px-2 py-2 text-right text-sm">{result.sales_current.toFixed(2)}</td>
                            <td className="px-2 py-2 text-right text-sm">{result.sales_previous_year_period.toFixed(2)}</td>
                            <td className="px-2 py-2 text-right text-sm">{formatGrowth(calculateGrowth(result.sales_current, result.sales_previous_year_period))}</td>
                            
                            <td className="px-2 py-2 text-right text-sm">{result.pat_current.toFixed(2)}</td>
                            <td className="px-2 py-2 text-right text-sm">{result.pat_previous_year_period.toFixed(2)}</td>
                            <td className="px-2 py-2 text-right text-sm">{formatGrowth(calculateGrowth(result.pat_current, result.pat_previous_year_period))}</td>
                            
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{date}</td>
                            
                            <td className="px-4 py-3 whitespace-nowrap text-center">
                                <div className="flex items-center justify-center space-x-2">
                                    <Button size="sm" variant="secondary" className="!p-1.5" onClick={() => onViewDocument(result, 'FINANCIAL_RESULT')}>Result</Button>
                                    {concall ? (
                                        <Button size="sm" variant="secondary" className="!p-1.5" onClick={() => onViewDocument(concall, 'CONCALL_TRANSCRIPT')}>Concall</Button>
                                    ) : (
                                        <Button size="sm" variant="secondary" className="!p-1.5" disabled>Concall</Button>
                                    )}
                                    {presentation ? (
                                        <Button size="sm" variant="secondary" className="!p-1.5" onClick={() => onViewDocument(presentation, 'INVESTOR_PRESENTATION')}>Presentation</Button>
                                    ) : (
                                         <Button size="sm" variant="secondary" className="!p-1.5" disabled>Presentation</Button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
};

const AnnualReportsTable: React.FC<{ 
    data: (AnnualReport & { sales_yoy: number | null; pat_yoy: number | null })[];
    onRowClick: (item: AnnualReport, type: SavedItemType) => void;
    onSave: (item: AnnualReport, type: SavedItemType) => void;
    onShare: (item: AnnualReport, type: SavedItemType) => void;
    onDownload: (item: AnnualReport, type: SavedItemType) => void;
    sortConfig: SortConfig;
    requestSort: (key: string | string[]) => void;
}> = ({ data, onRowClick, onSave, onShare, onDownload, sortConfig, requestSort }) => {
    const { isItemSaved } = useAppContext();
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 border-t border-b">
                <thead className="bg-gray-50">
                    <tr>
                        <th rowSpan={2} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase align-bottom border-b-2 border-gray-200">Financial Year</th>
                        <th colSpan={3} className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b-2 border-gray-200">Sales (CR)</th>
                        <th colSpan={3} className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b-2 border-gray-200">PAT (CR)</th>
                        <th rowSpan={2} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase align-bottom border-b-2 border-gray-200">Date</th>
                        <th rowSpan={2} className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase align-bottom border-b-2 border-gray-200">Actions</th>
                    </tr>
                    <tr>
                        <SortableHeaderCell title="Current Year" sortKey="sales_current_year" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t" />
                        <SortableHeaderCell title="Prev. Year" sortKey="sales_previous_year" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t" />
                        <SortableHeaderCell title="YoY %" sortKey="sales_yoy" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t" />
                        <SortableHeaderCell title="Current Year" sortKey="pat_current_year" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t" />
                        <SortableHeaderCell title="Prev. Year" sortKey="pat_previous_year" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t" />
                        <SortableHeaderCell title="YoY %" sortKey="pat_yoy" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t" />
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {data.map(report => {
                        const itemType = 'ANNUAL_REPORT';
                        const currentIsSaved = isItemSaved(report.id, itemType);
                        const { date, time } = formatDateTimestamp(report.date);
                        return (
                            <tr key={report.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => onRowClick(report, itemType)}>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{report.financial_year}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{report.sales_current_year.toLocaleString('en-IN')}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{report.sales_previous_year.toLocaleString('en-IN')}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{formatGrowth(report.sales_yoy)}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{report.pat_current_year.toLocaleString('en-IN')}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{report.pat_previous_year.toLocaleString('en-IN')}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-right">{formatGrowth(report.pat_yoy)}</td>
                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500"><div>{date}</div><div className="text-xs">{time}</div></td>
                                <td className="px-4 py-3 text-center" onClick={e => e.stopPropagation()}>
                                    <div className="flex items-center justify-center space-x-1">
                                        <button onClick={() => onSave(report, itemType)} title="Save" className={`p-1.5 rounded-md ${currentIsSaved ? 'text-blue-600 bg-blue-100' : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'}`}>{currentIsSaved ? <IconBookmarkFilled className="w-4 h-4" /> : <IconBookmark className="w-4 h-4" />}</button>
                                        <button onClick={() => onShare(report, itemType)} title="Share" className="p-1.5 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50"><IconShare className="w-4 h-4"/></button>
                                        <button onClick={() => onDownload(report, itemType)} title="Download" className="p-1.5 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50"><IconDownload className="w-4 h-4"/></button>
                                    </div>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    );
};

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
    const { headline, category_value, published_at, ai_sentiment } = announcement;
    const { date, time } = formatDateTimestamp(published_at);
    const formattedDateTime = `${date}, ${time}`;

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
                    <CategoryPill category={category_value} />
                    <div
                        className={`w-1.5 h-1.5 rounded-full ${sentimentColor}`}
                        title={`Sentiment: ${ai_sentiment}`}
                    ></div>
                </div>

                <p className="text-[13px] font-normal text-gray-800 leading-normal line-clamp-2 mb-2" title={headline}>
                    {headline}
                </p>
                
                <p className="text-xs font-normal text-gray-400">
                    {formattedDateTime}
                </p>
            </div>
        </div>
    );
};

const CompanyPage: React.FC = () => {
    const { companyId } = useParams<{ companyId: string }>();
    const { isItemSaved, selectedSentimentFilters, categoryFilters, showProceduralAdminNews, customStartDate, customEndDate, dateRangeError, getItemNotes } = useAppContext();
    const [searchParams, setSearchParams] = useSearchParams();
    const { openSaveModal, openUnsaveModal, SaveActionModals } = useSaveAction();

    const [company, setCompany] = useState<Company | null>(null);
    const [stockPrice, setStockPrice] = useState<StockPrice | null>(null);
    const [loading, setLoading] = useState(true);
    const [readAnnouncementIds, setReadAnnouncementIds] = useState<Set<number>>(new Set());

    const [sortConfig, setSortConfig] = useState<SortConfig>(null);

    const TABS: { [key: string]: string } = {
        overview: 'Overview', 
        announcements: 'Announcements', 
        'financials-and-docs': 'Financials & Docs',
        'annual-reports': 'Annual Reports', 
        'bulk-block-deals': 'Bulk & Block Deals', 
        'insider-trades': 'Insider Trades',
    };
    
    const activeTabSlug = useMemo(() => searchParams.get('tab') || 'overview', [searchParams]);

    const [isAboutPanelVisible, setAboutPanelVisible] = useState(false);
    const [isDetailsPanelVisible, setDetailsPanelVisible] = useState(false);
    
    const [selectedItem, setSelectedItem] = useState<{ item: AnyItem; type: SavedItemType } | null>(null);
    const pageRef = useRef<HTMLDivElement>(null);
    const [currentPage, setCurrentPage] = useState(1);
    
    // --- Desktop Master-Detail State (for Announcements) ---
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementItem | null>(null);
    const [masterPanelWidth, setMasterPanelWidth] = useState(400);
    const [isResizing, setIsResizing] = useState(false);
    const masterPanelRef = useRef<HTMLDivElement>(null);
    const [activeMasterTab, setActiveMasterTab] = useState<'all' | 'unread'>('all');
    const [visibleDesktopItems, setVisibleDesktopItems] = useState(ANNOUNCEMENTS_PER_PAGE_DESKTOP);
    const [isDesktopLoadingMore, setIsDesktopLoadingMore] = useState(false);
    const desktopObserverTarget = useRef<HTMLDivElement | null>(null);
    const masterScrollContainerRef = useRef<HTMLDivElement | null>(null);


    const requestSort = (key: string | string[]) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && JSON.stringify(sortConfig.key) === JSON.stringify(key) && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        pageRef.current?.closest('main')?.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    useEffect(() => {
        setLoading(true);
        const numericId = Number(companyId);
        const foundCompany = !isNaN(numericId) ? mockCompanies.find(c => c.id === numericId) : undefined;
        
        setCompany(foundCompany || null);
        setStockPrice(foundCompany ? mockStockPrice(foundCompany.id) : null);
        setLoading(false);
    }, [companyId]);
    
    useEffect(() => { 
        setCurrentPage(1); 
        setSortConfig(null);
    }, [activeTabSlug, customStartDate, customEndDate, selectedSentimentFilters, categoryFilters, showProceduralAdminNews]);

    const handleRowClick = useCallback((item: AnyItem, itemType: SavedItemType) => {
        if(itemType === 'ANNOUNCEMENT') {
          setSelectedAnnouncement(item as AnnouncementItem);
          setReadAnnouncementIds(prev => new Set(prev).add(item.id));
        }
        setSelectedItem({ item, type: itemType }); 
        if (window.matchMedia('(max-width: 1023px)').matches) {
            setDetailsPanelVisible(true);
        }
    }, []);

    const handleSave = useCallback((item: AnyItem, itemType: SavedItemType) => {
        openSaveModal(item, itemType);
    }, [openSaveModal]);
    
    const handleShare = (item: AnyItem, itemType: SavedItemType) => alert(`Sharing mock for ${itemType}: ID ${item.id}`);
    const handleDownload = (item: AnyItem, itemType: SavedItemType) => alert(`Downloading mock for ${itemType}: ID ${item.id}`);

    const handleAnnouncementSaveToggle = (item: AnnouncementItem) => {
        if (isItemSaved(item.id, 'ANNOUNCEMENT')) {
            openUnsaveModal(item, 'ANNOUNCEMENT');
        } else {
            openSaveModal(item, 'ANNOUNCEMENT');
        }
    };

    const { paginatedData, totalPages, allAnnouncements } = useMemo(() => {
        if (!company) return { paginatedData: [], totalPages: 0, allAnnouncements: [] };
        let items: AnyItem[] = [];
        let dateKey: string | undefined;

        switch (TABS[activeTabSlug]) {
            case 'Announcements':
                dateKey = 'published_at';
                let announcements = mockAnnouncements.filter(a => a.company_id === company.id);
                if (showProceduralAdminNews) announcements = announcements.filter(a => a.category_value === "PROCEDURAL_ADMIN");
                else {
                    announcements = announcements.filter(a => a.category_value !== "PROCEDURAL_ADMIN");
                    const checkedCategories = new Set(categoryFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
                    if (checkedCategories.size > 0) announcements = announcements.filter(a => checkedCategories.has(a.category_value));
                }
                if (selectedSentimentFilters.length > 0) announcements = announcements.filter(a => selectedSentimentFilters.includes(a.ai_sentiment));
                items = announcements;
                break;
            case 'Annual Reports': 
                dateKey = 'date'; 
                items = mockAnnualReports.filter(r => r.company_id === company.id)
                    .map(r => ({
                        ...r,
                        sales_yoy: calculateGrowth(r.sales_current_year, r.sales_previous_year),
                        pat_yoy: calculateGrowth(r.pat_current_year, r.pat_previous_year),
                    })); 
                break;
            case 'Bulk & Block Deals': dateKey = 'deal_date'; items = mockLargeDeals.filter(d => d.company_id === company.id && (d.deal_type === 'BULK' || d.deal_type === 'BLOCK')); break;
            case 'Insider Trades': dateKey = 'deal_date'; items = mockLargeDeals.filter(d => d.company_id === company.id && d.deal_type === 'INSIDER'); break;
            case 'Financials & Docs': items = mockFinancialResults.filter(r => r.company_id === company.id); break; // No pagination for this custom tab
            default: items = [];
        }
        
        if (dateKey && !dateRangeError) {
            const filterStartDate = new Date(customStartDate);
            filterStartDate.setHours(0, 0, 0, 0);
            const filterEndDate = new Date(customEndDate);
            filterEndDate.setHours(23, 59, 59, 999);

            items = items.filter(item => {
                const itemDateStr = getNestedValue(item, dateKey as string);
                if (!itemDateStr) return false;
                const itemDate = new Date(itemDateStr);
                return itemDate >= filterStartDate && itemDate <= filterEndDate;
            });
        }
        
        if (activeTabSlug === 'annual-reports' && sortConfig) {
             items.sort((a, b) => {
                const valA = getNestedValue(a, sortConfig.key);
                const valB = getNestedValue(b, sortConfig.key);
                if (valA === null || valA === undefined) return 1;
                if (valB === null || valB === undefined) return -1;
                if (valA < valB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (valA > valB) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        } else if (dateKey) {
            items.sort((a, b) => new Date(getNestedValue(b, dateKey as string)).getTime() - new Date(getNestedValue(a, dateKey as string)).getTime());
        }
        
        if (activeTabSlug === 'financials-and-docs') {
             return { paginatedData: items, totalPages: 1, allAnnouncements: [] };
        }
        
        const announcementsForTab = TABS[activeTabSlug] === 'Announcements' ? items : [];

        const paginated = items.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
        return { paginatedData: paginated, totalPages: Math.ceil(items.length / ITEMS_PER_PAGE), allAnnouncements: announcementsForTab as AnnouncementItem[] };
    }, [company, activeTabSlug, currentPage, customStartDate, customEndDate, dateRangeError, selectedSentimentFilters, categoryFilters, showProceduralAdminNews, sortConfig]);

    const unreadAnnouncements = useMemo(() => {
      return allAnnouncements.filter(ann => !readAnnouncementIds.has(ann.id));
    }, [allAnnouncements, readAnnouncementIds]);

    const displayedAnnouncements = activeMasterTab === 'all' ? allAnnouncements : unreadAnnouncements;
    
    const desktopAnnouncements = useMemo(() => displayedAnnouncements.slice(0, visibleDesktopItems), [displayedAnnouncements, visibleDesktopItems]);
    
    const panelContent = useMemo(() => {
        const item = selectedAnnouncement;
        if (!item || !company) return null;

        const { date, time } = formatDateTimestamp(item.published_at);
        const categoryInfo = FilterCategoriesData.flatMap(g => g.subCategories).find(s => s.value === item.category_value);
        
        const crumbs = [
            { name: company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${company.id}` },
            categoryInfo ? { name: categoryInfo.name, path: `${RoutesPath.CATEGORY_PAGE_BASE}/${item.category_value}` } : null,
        ].filter(Boolean) as { name: string; path: string }[];
        
        const note = getItemNotes(item.id, 'ANNOUNCEMENT');
        
        return { item, headline: item.headline, date, time, crumbs, note };
    }, [selectedAnnouncement, company, getItemNotes]);

    const actionBtnClass = "flex items-center space-x-2 py-[5px] px-3 rounded border border-[#e5e5e5] bg-white text-xs font-normal cursor-pointer transition-all duration-150 ease text-[#666] hover:bg-gray-100";


    if (loading) return <div className="text-center p-10">Loading...</div>;
    if (!company || !stockPrice) return <Navigate to="/404" replace />;
    
    const renderTabContent = () => {
        if (activeTabSlug === 'overview') return <OverviewTab company={company} onReadMore={() => setAboutPanelVisible(true)} handleRowClick={handleRowClick} setSearchParams={setSearchParams} />;
        if (activeTabSlug === 'financials-and-docs') return <FinancialsDocsTable company={company} onViewDocument={handleRowClick} />;
        if (activeTabSlug === 'announcements') {
            return (
                <div className="flex h-full">
                    {/* Master Panel */}
                    <div ref={masterPanelRef} className="hidden lg:flex flex-col border-r border-gray-200 bg-white relative" style={{ width: `${masterPanelWidth}px` }}>
                        <div className="p-4 border-b border-gray-200 flex-shrink-0">
                            <div className="flex space-x-2">
                                <button onClick={() => setActiveMasterTab('all')} className={`px-3 py-1.5 text-sm font-medium rounded-md ${activeMasterTab === 'all' ? 'bg-gray-200 text-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>All ({allAnnouncements.length})</button>
                                <button onClick={() => setActiveMasterTab('unread')} className={`px-3 py-1.5 text-sm font-medium rounded-md ${activeMasterTab === 'unread' ? 'bg-gray-200 text-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>Unread ({unreadAnnouncements.length})</button>
                            </div>
                        </div>
                        <div ref={masterScrollContainerRef} className="overflow-y-auto flex-grow announcement-pane-scroll">
                            {desktopAnnouncements.map(item => <AnnouncementListItem key={item.id} announcement={item} onClick={(item) => handleRowClick(item, 'ANNOUNCEMENT')} isSelected={selectedAnnouncement?.id === item.id} isRead={readAnnouncementIds.has(item.id)} />)}
                            <div ref={desktopObserverTarget} />
                            {isDesktopLoadingMore && <div className="flex justify-center items-center py-4"><IconLoader className="w-6 h-6 animate-spin text-gray-400" /></div>}
                        </div>
                    </div>
                    {/* Detail Panel */}
                    <div className="flex-1 overflow-y-auto bg-white announcement-pane-scroll">
                         {panelContent ? (
                            <DetailViewPanel
                                breadcrumbs={<Breadcrumbs crumbs={panelContent.crumbs} />}
                                title={panelContent.headline}
                                metaInfo={<p className="text-sm text-black">{panelContent.date} - {panelContent.time}</p>}
                                note={panelContent.note}
                                actionButtons={
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => handleAnnouncementSaveToggle(panelContent.item)} className={actionBtnClass}>
                                            {isItemSaved(panelContent.item.id, 'ANNOUNCEMENT') ? <IconBookmarkFilled className="w-4 h-4 text-blue-600"/> : <IconBookmark className="w-4 h-4"/>}
                                            <span>{isItemSaved(panelContent.item.id, 'ANNOUNCEMENT') ? 'Saved' : 'Save'}</span>
                                        </button>
                                        <button onClick={() => handleShare(panelContent.item, 'ANNOUNCEMENT')} className={actionBtnClass}><IconShare className="w-4 h-4"/><span>Share</span></button>
                                        <button onClick={() => handleDownload(panelContent.item, 'ANNOUNCEMENT')} className={actionBtnClass}><IconDownload className="w-4 h-4"/><span>Download</span></button>
                                    </div>
                                }
                            >
                                <ItemDetailContent item={panelContent.item} itemType="ANNOUNCEMENT" />
                            </DetailViewPanel>
                        ) : (
                            <div className="flex items-center justify-center h-full text-center text-gray-500 p-4"><p>Select an announcement to view details.</p></div>
                        )}
                    </div>
                </div>
            )
        }
        if (activeTabSlug === 'annual-reports') return <AnnualReportsTable data={paginatedData as any} onRowClick={handleRowClick} onSave={handleSave} onShare={handleShare} onDownload={handleDownload} sortConfig={sortConfig} requestSort={requestSort} />;
        if (activeTabSlug === 'bulk-block-deals' || activeTabSlug === 'insider-trades') {
            return (
                <LargeDealsTable 
                    items={paginatedData as any}
                    onRowClick={(item) => handleRowClick(item, 'LARGE_DEAL')}
                    renderActions={(deal) => {
                        const itemType = 'LARGE_DEAL';
                        const currentIsSaved = isItemSaved(deal.id, itemType);
                        return (
                             <button onClick={(e) => { e.stopPropagation(); handleSave(deal, itemType)}} title="Save" className={`p-1.5 rounded-md ${currentIsSaved ? 'text-blue-600 bg-blue-100' : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50'}`}>
                                {currentIsSaved ? <IconBookmarkFilled className="w-4 h-4" /> : <IconBookmark className="w-4 h-4" />}
                            </button>
                        )
                    }}
                    sortConfig={sortConfig}
                    requestSort={requestSort}
                    showCompanyColumn={false}
                    isInsiderTable={activeTabSlug === 'insider-trades'}
                />
            );
        }
        return null;
    };
    
    return (
        <div ref={pageRef} className="h-full flex flex-col">
            {/* Header */}
            <header className="px-6 pt-0 lg:pt-0 mb-4 flex-shrink-0">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">{company.company_name}</h1>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                            {company.nse_code && <span>NSE: {company.nse_code}</span>}
                            {company.bse_code && <span>BSE: {company.bse_code}</span>}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold">{stockPrice.price.toFixed(2)}</div>
                        <div className={`text-sm font-semibold ${stockPrice.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {stockPrice.change.toFixed(2)} ({stockPrice.changePercent.toFixed(2)}%)
                        </div>
                        <div className="text-xs text-gray-500 mt-1">{stockPrice.lastUpdated}</div>
                    </div>
                </div>
                <div className="mt-4">
                    <WatchlistDropdown company={company} />
                </div>
            </header>
            
            {/* Tabs */}
            <div className="border-b border-gray-200 px-6 flex-shrink-0">
                <nav className="-mb-px flex space-x-6 overflow-x-auto hide-scrollbar">
                    {Object.entries(TABS).map(([slug, name]) => (
                        <button key={slug} onClick={() => setSearchParams({ tab: slug })}
                            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTabSlug === slug ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            {name}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Content */}
            <div className="flex-grow overflow-y-auto">
                <div className="lg:hidden p-4 space-y-4">
                    {(paginatedData as AnnouncementItem[]).map(item => (
                        <AnnouncementCard 
                            key={item.id}
                            announcement={item}
                            isRead={readAnnouncementIds.has(item.id)}
                            onClick={(item) => handleRowClick(item, 'ANNOUNCEMENT')}
                            onSaveToggle={handleAnnouncementSaveToggle}
                            onShare={(item) => handleShare(item, 'ANNOUNCEMENT')}
                            onDownload={(item) => handleDownload(item, 'ANNOUNCEMENT')}
                        />
                    ))}
                </div>
                <div className="hidden lg:block h-full">
                    {renderTabContent()}
                </div>
            </div>
            {totalPages > 1 && activeTabSlug !== 'overview' && activeTabSlug !== 'announcements' && activeTabSlug !== 'financials-and-docs' && (
                <div className="flex-shrink-0 px-6 py-2 border-t flex justify-end">
                    <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
                </div>
            )}

            <SaveActionModals />
            <AboutPanel title={`About ${company.company_name}`} content={company.profile || ''} isVisible={isAboutPanelVisible} onClose={() => setAboutPanelVisible(false)} />
            <DetailsSidePanel 
                item={selectedItem?.item} 
                itemType={selectedItem?.type} 
                isVisible={isDetailsPanelVisible} 
                onClose={() => setDetailsPanelVisible(false)}
                onSave={handleSave}
                onShare={handleShare}
                onDownload={handleDownload}
            />
        </div>
    );
};

export default CompanyPage;
