
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { mockAnnouncements, mockFinancialResults, mockLargeDeals, mockCorporateActionItems } from '../services/mockData';
import { RoutesPath, IconBell, IconListDetails, IconChartBar, IconUsers, IconChevronDown, IconSettings } from '../constants';
import { AnyItem, SavedItemType, Watchlist, AnnouncementItem, FinancialResult, LargeDeal, CorporateActionItem } from '../types';
import DetailsSidePanel from '../components/ui/DetailsSidePanel';
import { useSaveAction } from '../hooks/useSaveAction';
import Button from '../components/ui/Button';
import { DashboardFeedSkeleton, DashboardSidebarWidgetSkeleton, SkeletonBlock } from '../components/ui/Skeletons';

// --- Helper Functions ---
const calculateGrowth = (current?: number, previous?: number): number | null => {
    if (current === undefined || previous === undefined || previous === null || current === null || previous === 0) {
        return null;
    }
    return ((current - previous) / Math.abs(previous)) * 100;
};

const formatGrowth = (growthPercent: number | null) => {
    if (growthPercent === null) {
        return <span className="text-gray-400 font-normal">N/A</span>;
    }
    const color = growthPercent >= 0 ? 'text-green-600' : 'text-red-600';
    const sign = growthPercent >= 0 ? '▲' : '▼';
    return <span className={`${color} font-medium`}>{sign} {Math.abs(growthPercent).toFixed(1)}%</span>;
};

const formatDateTime = (date: Date) => {
    const today = new Date();
    const isToday = date.getDate() === today.getDate() &&
                    date.getMonth() === today.getMonth() &&
                    date.getFullYear() === today.getFullYear();

    if (isToday) {
        return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
    }
    
    const datePart = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    const timePart = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${datePart}, ${timePart}`;
};


const DashboardPage: React.FC = () => {
    const { watchlists, followedInvestorIds } = useAppContext();
    const navigate = useNavigate();
    const [selectedWatchlistId, setSelectedWatchlistId] = useState<string>('all');
    const [selectedItem, setSelectedItem] = useState<{ item: AnyItem; type: SavedItemType } | null>(null);
    const [isPanelVisible, setPanelVisible] = useState(false);
    const { openSaveModal, SaveActionModals } = useSaveAction();
    const [isLoading, setIsLoading] = useState(false);

    // --- New/updated state for the dynamic feed ---
    const [visibleOldItemsCount, setVisibleOldItemsCount] = useState(10);
    const [feedKey, setFeedKey] = useState(0); // Used to force a refresh of the feed memo
    const feedContainerRef = useRef<HTMLDivElement>(null);
    const lastVisitTimestamp = useMemo(() => {
        const date = new Date();
        date.setHours(0, 0, 0, 0); // Start of today
        return date;
    }, []);

    const handleFeedItemClick = useCallback((item: AnyItem, itemType: SavedItemType) => {
        setSelectedItem({ item, type: itemType });
        setPanelVisible(true);
    }, []);

    const closePanel = useCallback(() => {
        setPanelVisible(false);
        const timer = setTimeout(() => {
            setSelectedItem(null);
        }, 300);
        return () => clearTimeout(timer);
    }, []);

    const watchlistsToFilter = useMemo(() => {
        return selectedWatchlistId === 'all'
            ? watchlists
            : watchlists.filter(wl => wl.id === Number(selectedWatchlistId));
    }, [selectedWatchlistId, watchlists]);
    
    const companyIdsInWatchlist = useMemo(() => new Set(watchlistsToFilter.flatMap(wl => wl.companies)), [watchlistsToFilter]);

     const { newItems, oldItems } = useMemo(() => {
        if (watchlistsToFilter.length === 0) return { newItems: [], oldItems: [] };
        
        const announcements = mockAnnouncements
            .filter(ann => {
                return watchlistsToFilter.some(wl => {
                    const hasCompanies = wl.companies.length > 0;
                    const hasCategories = wl.categories.length > 0;
                    if (!hasCompanies && !hasCategories) return false;

                    const companyMatch = hasCompanies && wl.companies.includes(ann.company.id);
                    const categoryMatch = hasCategories && wl.categories.includes(ann.category_value);
                    
                    if (hasCompanies && hasCategories) return companyMatch && categoryMatch;
                    if (hasCompanies) return companyMatch;
                    return categoryMatch;
                });
            })
            .map(item => ({ id: `ann-${item.id}`, type: 'ANNOUNCEMENT' as const, date: new Date(item.published_at), content: item }))
            .sort((a, b) => b.date.getTime() - a.date.getTime());

        const newItems = announcements.filter(item => item.date >= lastVisitTimestamp);
        const oldItems = announcements.filter(item => item.date < lastVisitTimestamp);

        return { newItems, oldItems };
    }, [watchlistsToFilter, feedKey, lastVisitTimestamp]);

    const displayedOldItems = useMemo(() => {
        return oldItems.slice(0, visibleOldItemsCount);
    }, [oldItems, visibleOldItemsCount]);

    const loadNewAnnouncements = () => {
        if (feedContainerRef.current) {
            feedContainerRef.current.scrollTop = 0;
        }
        setVisibleOldItemsCount(10); // Reset visible count to show the latest
        setFeedKey(prev => prev + 1); // Trigger a re-fetch/re-sort of all items
    };
    
    const keyFinancialResults = useMemo(() => {
        if (companyIdsInWatchlist.size === 0) return [];
        return mockFinancialResults
            .filter(r => companyIdsInWatchlist.has(r.company.id))
            .sort((a, b) => new Date(b.announcement.published_at).getTime() - new Date(a.announcement.published_at).getTime())
            .slice(0, 4);
    }, [companyIdsInWatchlist]);

    const smartMoneyDeals = useMemo(() => {
         if (companyIdsInWatchlist.size === 0) return [];
         return mockLargeDeals
            .filter(d => companyIdsInWatchlist.has(d.company.id) && d.linked_investor_id && followedInvestorIds.has(d.linked_investor_id))
            .sort((a,b) => new Date(b.deal_date).getTime() - new Date(a.deal_date).getTime())
            .slice(0, 4);
    }, [companyIdsInWatchlist, followedInvestorIds]);

    const upcomingCorporateActions = useMemo(() => {
        if (companyIdsInWatchlist.size === 0) return [];
        return mockCorporateActionItems
            .filter(ca => companyIdsInWatchlist.has(ca.company.id))
            .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 4);
    }, [companyIdsInWatchlist]);

    // --- Empty State Check ---
    if (watchlists.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-10 bg-white rounded-lg shadow">
                <IconBell className="w-16 h-16 text-blue-500 mb-6" />
                <h2 className="text-2xl font-semibold text-gray-700 mb-2">Welcome to Your Dashboard!</h2>
                <p className="text-gray-500 mb-6">Create a watchlist to personalize your feed and receive relevant updates.</p>
                <Link to={RoutesPath.WATCHLIST} className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition duration-150">
                    Create Your First Watchlist
                </Link>
            </div>
        );
    }
    
    // --- Render Functions for Feed Items ---
    const renderFeedItem = (item: { id: string; type: 'ANNOUNCEMENT'; date: Date; content: AnnouncementItem }, index: number) => {
        const { id, content } = item;
        
        return (
            <div 
                key={id} 
                className="p-3 hover:bg-gray-50 transition-colors cursor-pointer animate-fadeInUp"
                style={{ animationDelay: `${index * 30}ms` }}
                onClick={() => handleFeedItemClick(content, 'ANNOUNCEMENT')}
            >
                 <div className="flex justify-between items-start gap-3">
                    <div className="flex-grow">
                         <Link
                            to={`${RoutesPath.COMPANY_PAGE_BASE}/${content.company.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="text-sm font-semibold text-gray-800 hover:text-blue-600 hover:underline"
                            title={content.company.company_name}
                        >
                            {content.company.company_name}
                        </Link>
                        <p className="text-sm text-gray-600 mt-0.5" title={content.headline}>
                            {content.headline}
                        </p>
                    </div>
                    <p className="text-xs text-gray-500 flex-shrink-0 whitespace-nowrap">{formatDateTime(item.date)}</p>
                </div>
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <SkeletonBlock className="w-48 h-10" />
                    <SkeletonBlock className="w-32 h-8" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-4">
                        <DashboardFeedSkeleton />
                    </div>
                    <div className="space-y-6">
                        <DashboardSidebarWidgetSkeleton />
                        <DashboardSidebarWidgetSkeleton />
                        <DashboardSidebarWidgetSkeleton />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header and Filter */}
            <div className="flex justify-between items-center">
                <div className="relative flex-shrink-0">
                    <select
                        id="watchlist-filter"
                        value={selectedWatchlistId}
                        onChange={(e) => {
                            setSelectedWatchlistId(e.target.value);
                            loadNewAnnouncements();
                        }}
                        className="appearance-none bg-white border border-gray-300 rounded-md py-2 pl-3 pr-10 text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:border-blue-500"
                    >
                        <option value="all">All Watchlists</option>
                        {watchlists.map(wl => <option key={wl.id} value={wl.id}>{wl.name}</option>)}
                    </select>
                    <IconChevronDown className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
                </div>
                <Button variant="secondary" size="sm" onClick={() => navigate(RoutesPath.WATCHLIST)} leftIcon={<IconSettings className="w-4 h-4" />}>
                    <span className="hidden sm:inline">Manage </span>Watchlists
                </Button>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Live Feed */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm flex flex-col relative animate-fadeInUp" style={{ animationDelay: '100ms' }}>
            
                    <div ref={feedContainerRef} className="flex-grow p-4 space-y-4">
                        {/* New Announcements */}
                        {newItems.length > 0 && (
                            <div>
                                <div className="text-xs font-semibold text-gray-500 uppercase px-3 pb-1">Today</div>
                                <div className="border border-gray-200 rounded-md">
                                    <div className="divide-y divide-gray-200">
                                        {newItems.map((item, index) => renderFeedItem(item, index))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Separator */}
                        {oldItems.length > 0 && newItems.length > 0 && (
                            <div className="flex items-center">
                                <div className="flex-grow border-t border-gray-300"></div>
                                <span className="flex-shrink-0 mx-4 text-xs font-semibold text-gray-500 uppercase">last visit</span>
                                <div className="flex-grow border-t border-gray-300"></div>
                            </div>
                        )}

                        {/* Old Announcements */}
                        {displayedOldItems.length > 0 && (
                            <div className="border border-gray-200 rounded-md">
                                <div className="divide-y divide-gray-200">
                                    {displayedOldItems.map((item, index) => renderFeedItem(item, newItems.length + index))}
                                </div>
                            </div>
                        )}
                        
                        {/* Empty State for Feed */}
                        {newItems.length === 0 && oldItems.length === 0 && (
                            <p className="text-center text-gray-500 pt-8">No recent announcements for this selection.</p>
                        )}
                    </div>

                    {/* Show More Button */}
                    {oldItems.length > visibleOldItemsCount && (
                        <div className="p-4 border-t border-gray-100 text-center">
                            <button
                                onClick={() => setVisibleOldItemsCount(prev => prev + 10)}
                                className="bg-white text-blue-600 font-semibold py-2 px-5 rounded-full hover:bg-gray-100 transition-all duration-200 text-sm shadow-md border border-gray-200 focus:outline-none"
                            >
                                Show More
                            </button>
                        </div>
                    )}
                </div>


                {/* Right Column: Context Widgets */}
                <div className="space-y-6 animate-fadeInUp" style={{ animationDelay: '200ms' }}>
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="text-lg font-semibold text-gray-800">Key Financials</h2>
                            <Link to={`${RoutesPath.MARKET_FEED}?tab=financial-results`} className="text-xs text-blue-600 hover:underline">View All</Link>
                        </div>
                        <div className="space-y-3">
                           {keyFinancialResults.length > 0 ? keyFinancialResults.map(res => (
                               <div key={res.id} className="text-sm">
                                   <Link to={`${RoutesPath.COMPANY_PAGE_BASE}/${res.company.id}`} className="font-medium text-gray-700 hover:underline">{res.company.company_name}</Link>
                                   <div className="flex items-center text-xs mt-1 space-x-4">
                                        <span>
                                            <span className="text-gray-500">Sales YoY: </span>
                                            {formatGrowth(calculateGrowth(res.sales_current, res.sales_previous_year_period))}
                                        </span>
                                        <span>
                                            <span className="text-gray-500">PAT YoY: </span>
                                            {formatGrowth(calculateGrowth(res.pat_current, res.pat_previous_year_period))}
                                        </span>
                                   </div>
                               </div>
                           )) : <p className="text-center text-gray-500 py-4 text-xs">No recent financial results.</p>}
                        </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="text-lg font-semibold text-gray-800">Smart Money Moves</h2>
                            <Link to={RoutesPath.SMART_MONEY} className="text-xs text-blue-600 hover:underline">View All</Link>
                        </div>
                        <div className="space-y-3">
                           {smartMoneyDeals.length > 0 ? smartMoneyDeals.map(deal => (
                               <div key={deal.id} className="text-sm">
                                   <p className="font-medium text-gray-700">
                                       <Link to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${deal.linked_investor_id}`} className="text-blue-600 hover:underline">{deal.investor?.primary_name}</Link>
                                       <span className={`font-bold ${deal.transaction_type === 'BUY' ? 'text-green-600' : 'text-red-600'}`}>{deal.transaction_type === 'BUY' ? ' bought ' : ' sold '}</span>
                                       <Link to={`${RoutesPath.COMPANY_PAGE_BASE}/${deal.company.id}`} className="hover:underline">{deal.company.company_name}</Link>
                                   </p>
                                   <p className="text-xs text-gray-500">Value: {deal.value_cr.toFixed(2)} Cr</p>
                               </div>
                           )) : <p className="text-center text-gray-500 py-4 text-xs">No recent deals by your followed investors in this selection.</p>}
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-3">
                            <h2 className="text-lg font-semibold text-gray-800">Corporate Actions</h2>
                            <Link to={`${RoutesPath.MARKET_FEED}?tab=corporate-actions`} className="text-xs text-blue-600 hover:underline">View All</Link>
                        </div>
                         <div className="space-y-3">
                           {upcomingCorporateActions.length > 0 ? upcomingCorporateActions.map(action => (
                                <div key={action.id} className="text-sm">
                                    <p className="font-medium text-gray-700"><Link to={`${RoutesPath.COMPANY_PAGE_BASE}/${action.company.id}`} className="hover:underline">{action.company.company_name}</Link>: <span className="text-gray-600">{action.details}</span></p>
                                    <p className="text-xs text-gray-500">{new Date(action.date).toLocaleDateString()}</p>
                                </div>
                            )) : <p className="text-center text-gray-500 py-4 text-xs">No upcoming actions.</p>}
                        </div>
                    </div>
                </div>
            </div>
            <DetailsSidePanel
                item={selectedItem?.item ?? null}
                itemType={selectedItem?.type ?? null}
                isVisible={isPanelVisible}
                onClose={closePanel}
                onSave={openSaveModal}
                onShare={(item, type) => alert(`Share for ${type} ID ${item.id} clicked.`)}
                onDownload={(item, type) => alert(`Downloading PDF for ${type} ID ${item.id} (mock).`)}
            />
            <SaveActionModals />
        </div>
    );
};

export default DashboardPage;
