import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { mockAnnouncements as rawMockAnnouncements } from '../services/mockData';
import { AnnouncementItem, SavedItemType, AnyItem, Sentiment } from '../types';
import { FilterCategoriesData, RoutesPath, IconLoader, IconBookmark, IconShare, IconDownload, IconBookmarkFilled, IconChevronDown } from '../constants';
import DetailsSidePanel, { ItemDetailContent, Breadcrumbs } from '../components/ui/DetailsSidePanel';
import { useSaveAction } from '../hooks/useSaveAction';
import AnnouncementCard from '../components/cards/AnnouncementCard';
import EmptyStateWithDateFilter from '../components/ui/EmptyStateWithDateFilter';
import EndOfFeed from '../components/ui/EndOfFeed';
import DetailViewPanel from '../components/ui/DetailViewPanel';
import MasterDetailLayout from '../components/layout/MasterDetailLayout';

const ITEMS_PER_PAGE_DESKTOP = 20;
const ITEMS_PER_PAGE_MOBILE = 15;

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


const CategoryPage: React.FC = () => {
    const { categoryValue } = useParams<{ categoryValue: string }>();
    const { 
        selectedWatchlistFilters, watchlists,
        selectedSentimentFilters,
        selectedMarketCapFilters, appliedManualMarketCapFilter,
        sectorFilters,
        customStartDate, customEndDate, dateRangeError,
        isItemSaved, getItemNotes, setDataSourceForCounts,
        readAnnouncementIds, markAnnouncementAsRead: markAsReadContext,
    } = useAppContext();
    
    const [dataVersion, setDataVersion] = useState(0);
    const { openSaveModal, openUnsaveModal, SaveActionModals } = useSaveAction({ onUpdate: () => setDataVersion(v => v + 1) });
    const [announcementsData, setAnnouncementsData] = useState<AnnouncementItem[]>([]);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementItem | null>(null);
    const [isPanelVisible, setIsPanelVisible] = useState<boolean>(false);
    const [masterSort, setMasterSort] = useState('latest');

    // --- Mobile specific state for infinite scroll ---
    const mainScrollRef = useRef<HTMLElement | null>(null);
    const [visibleMobileItems, setVisibleMobileItems] = useState(ITEMS_PER_PAGE_MOBILE);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const observerTarget = useRef<HTMLDivElement | null>(null);

    // Desktop infinite scroll states
    const [visibleDesktopItems, setVisibleDesktopItems] = useState(ITEMS_PER_PAGE_DESKTOP);
    const [isDesktopLoadingMore, setIsDesktopLoadingMore] = useState(false);
    const desktopObserverTarget = useRef<HTMLDivElement | null>(null);
    const masterScrollContainerRef = useRef<HTMLDivElement | null>(null);

    const categoryInfo = useMemo(() => {
        if (!categoryValue) return null;
        for (const superCat of FilterCategoriesData) {
            const subCat = superCat.subCategories.find(s => s.value === categoryValue);
            if (subCat) return { name: subCat.name, value: subCat.value };
        }
        return null;
    }, [categoryValue]);

    useEffect(() => {
        setDataSourceForCounts(rawMockAnnouncements.filter(a => a.category_value === categoryValue));
    }, [categoryValue, setDataSourceForCounts]);

    useEffect(() => {
        mainScrollRef.current = document.querySelector('main');
    }, []);

    useEffect(() => {
        const hydratedData = rawMockAnnouncements.map(ann => ({
          ...ann,
          isSaved: isItemSaved(ann.id, 'ANNOUNCEMENT'),
          notes: getItemNotes(ann.id, 'ANNOUNCEMENT'),
        }));
        setAnnouncementsData(hydratedData);
    }, [isItemSaved, getItemNotes, dataVersion]);
    
    useEffect(() => {
        setVisibleMobileItems(ITEMS_PER_PAGE_MOBILE);
        setIsLoadingMore(false);
        setVisibleDesktopItems(ITEMS_PER_PAGE_DESKTOP);
        setIsDesktopLoadingMore(false);
    }, [selectedWatchlistFilters, selectedSentimentFilters, selectedMarketCapFilters, sectorFilters, customStartDate, customEndDate, masterSort, appliedManualMarketCapFilter]);

    const filteredAnnouncements = useMemo(() => {
        if (!categoryValue) return [];

        let items = announcementsData.filter(ann => ann.category_value === categoryValue);

        if (selectedWatchlistFilters.length > 0) {
            const companyIds = new Set(watchlists.filter(wl => selectedWatchlistFilters.includes(wl.id)).flatMap(wl => wl.companies));
            items = items.filter(ann => companyIds.has(ann.company_id));
        }

        if (selectedSentimentFilters.length > 0) {
            items = items.filter(ann => selectedSentimentFilters.includes(ann.ai_sentiment));
        }
        
        if (!dateRangeError) {
            const filterStartDate = new Date(customStartDate);
            filterStartDate.setHours(0, 0, 0, 0);
            const filterEndDate = new Date(customEndDate);
            filterEndDate.setHours(23, 59, 59, 999);
            items = items.filter(ann => {
                const annDate = new Date(ann.published_at);
                return annDate >= filterStartDate && annDate <= filterEndDate;
            });
        }
        
        if (appliedManualMarketCapFilter) {
            const { min, max } = appliedManualMarketCapFilter;
            items = items.filter(item => {
                const cap = item.company.market_cap_cr;
                return cap != null && (min === null || cap >= min) && (max === null || cap < max);
            });
        } else if (selectedMarketCapFilters.length > 0) {
            items = items.filter(ann => {
                const marketCap = ann.company.market_cap_cr;
                if (marketCap === undefined || marketCap === null) return false;
                return selectedMarketCapFilters.some(range => {
                    const { min, max } = range.value;
                    return (min === null || marketCap >= min) && (max === null || marketCap < max);
                });
            });
        }

        const checkedSectors = new Set(sectorFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
        if (checkedSectors.size > 0) {
            items = items.filter(ann => ann.company.sector && checkedSectors.has(ann.company.sector));
        }

        items.sort((a, b) => {
            switch (masterSort) {
                case 'mcap_desc':
                    return (b.company.market_cap_cr || 0) - (a.company.market_cap_cr || 0);
                case 'mcap_asc':
                    return (a.company.market_cap_cr || 0) - (b.company.market_cap_cr || 0);
                case 'latest':
                default:
                    return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
            }
        });

        return items;
    }, [
        categoryValue, announcementsData, selectedWatchlistFilters, watchlists,
        selectedSentimentFilters, selectedMarketCapFilters, appliedManualMarketCapFilter, sectorFilters,
        customStartDate, customEndDate, dateRangeError, masterSort
    ]);

    const mobileAnnouncements = useMemo(() => {
        return filteredAnnouncements.slice(0, visibleMobileItems);
    }, [filteredAnnouncements, visibleMobileItems]);

    const desktopAnnouncements = useMemo(() => {
        return filteredAnnouncements.slice(0, visibleDesktopItems);
    }, [filteredAnnouncements, visibleDesktopItems]);

    const loadMoreItems = useCallback(() => {
        if (isLoadingMore || visibleMobileItems >= filteredAnnouncements.length) return;
        setIsLoadingMore(true);
        setTimeout(() => {
            setVisibleMobileItems(prev => prev + ITEMS_PER_PAGE_MOBILE);
            setIsLoadingMore(false);
        }, 500);
    }, [isLoadingMore, visibleMobileItems, filteredAnnouncements.length]);
    
    const loadMoreDesktopItems = useCallback(() => {
        if (isDesktopLoadingMore || visibleDesktopItems >= filteredAnnouncements.length) return;
        setIsDesktopLoadingMore(true);
        setTimeout(() => {
            setVisibleDesktopItems(prev => prev + ITEMS_PER_PAGE_DESKTOP);
            setIsDesktopLoadingMore(false);
        }, 300);
    }, [isDesktopLoadingMore, visibleDesktopItems, filteredAnnouncements]);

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

    const handleRowClick = useCallback((item: AnnouncementItem) => {
        setSelectedAnnouncement(item);
        markAsReadContext(item.id);
        if (window.matchMedia('(max-width: 1023px)').matches) {
            setIsPanelVisible(true);
        }
    }, [markAsReadContext]);

    const closePanel = useCallback(() => {
        setIsPanelVisible(false);
        setTimeout(() => setSelectedAnnouncement(null), 300);
    }, []);
    
    const handleSaveToggle = useCallback((item: AnnouncementItem) => {
        if (isItemSaved(item.id, 'ANNOUNCEMENT')) {
            openUnsaveModal(item, 'ANNOUNCEMENT');
        } else {
            openSaveModal(item, 'ANNOUNCEMENT');
        }
    }, [isItemSaved, openSaveModal, openUnsaveModal]);
    
    const handlePanelSave = useCallback((item: AnyItem, itemType: SavedItemType) => {
        if (isItemSaved(item.id, itemType)) {
            openUnsaveModal(item, itemType);
        } else {
            openSaveModal(item, itemType);
        }
    }, [isItemSaved, openSaveModal, openUnsaveModal]);
    
     const panelContent = useMemo(() => {
        const item = selectedAnnouncement;
        if (!item) return null;
        const { date, time } = formatDateTimeForListItem(item.published_at);
        const crumbs = [
            { name: 'Announcements', path: RoutesPath.MARKET_FEED },
            categoryInfo ? { name: categoryInfo.name, path: `${RoutesPath.CATEGORY_PAGE_BASE}/${item.category_value}` } : null,
            { name: item.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${item.company.id}` }
        ].filter(Boolean) as { name: string; path: string }[];
        const note = getItemNotes(item.id, 'ANNOUNCEMENT');
        return { item, headline: item.headline, date, time, crumbs, note };
    }, [selectedAnnouncement, categoryInfo, getItemNotes]);

    const actionBtnClass = "flex items-center space-x-2 py-[5px] px-3 rounded border border-[#e5e5e5] bg-white text-xs font-normal cursor-pointer transition-all duration-150 ease text-[#666] hover:bg-gray-100";
    
    const sortOptions = [
        { value: 'latest', label: 'Latest' },
        { value: 'mcap_desc', label: 'Market Cap: High to Low' },
        { value: 'mcap_asc', label: 'Market Cap: Low to High' },
    ];

    if (!categoryInfo) {
        return <Navigate to="/404" replace />;
    }

    return (
        <div className="h-full flex flex-col">
            <header className="px-6 pt-0 lg:pt-0 mb-4 flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-800">{categoryInfo.name}</h1>
                <p className="text-sm text-gray-500 mt-1">All announcements for this category.</p>
            </header>
            <div className="hidden lg:flex flex-col h-full flex-grow overflow-hidden">
                 <MasterDetailLayout
                    masterHeader={
                        <div className="p-4 border-b border-gray-200">
                           <SortDropdown options={sortOptions} value={masterSort} onChange={setMasterSort} />
                        </div>
                    }
                    items={desktopAnnouncements}
                    allItems={filteredAnnouncements}
                    renderItem={(item, isSelected) => <AnnouncementListItem key={item.id} announcement={item} onClick={handleRowClick} isSelected={isSelected} isRead={readAnnouncementIds.has(item.id)} />}
                    selectedItem={selectedAnnouncement}
                    onSelectItem={(item) => handleRowClick(item as AnnouncementItem)}
                    detailContent={
                         panelContent ? (
                            <DetailViewPanel
                                breadcrumbs={<Breadcrumbs crumbs={panelContent.crumbs} />}
                                title={panelContent.headline}
                                metaInfo={<p className="text-sm text-black">{panelContent.date} - {panelContent.time}</p>}
                                note={panelContent.note}
                                actionButtons={
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => handleSaveToggle(panelContent.item)} className={actionBtnClass}>
                                            {isItemSaved(panelContent.item.id, 'ANNOUNCEMENT') ? <IconBookmarkFilled className="w-4 h-4 text-blue-600"/> : <IconBookmark className="w-4 h-4"/>}
                                            <span>{isItemSaved(panelContent.item.id, 'ANNOUNCEMENT') ? 'Saved' : 'Save'}</span>
                                        </button>
                                        <button onClick={() => alert('share')} className={actionBtnClass}><IconShare className="w-4 h-4"/><span>Share</span></button>
                                        <button onClick={() => alert('download')} className={actionBtnClass}><IconDownload className="w-4 h-4"/><span>Download</span></button>
                                    </div>
                                }
                            >
                                <ItemDetailContent item={panelContent.item} itemType="ANNOUNCEMENT" />
                            </DetailViewPanel>
                        ) : null
                    }
                    placeholderContent={<div className="flex items-center justify-center h-full text-center text-gray-500 p-4"><p>Select an announcement to view details.</p></div>}
                    onLoadMore={loadMoreDesktopItems}
                    isLoadingMore={isDesktopLoadingMore}
                    hasMore={visibleDesktopItems < filteredAnnouncements.length}
                    emptyState={<EmptyStateWithDateFilter message="No announcements found for this category." />}
                />
            </div>

            <div className="lg:hidden p-2 bg-gray-50 flex-grow overflow-y-auto">
                {mobileAnnouncements.length > 0 ? (
                    <div className="space-y-2">
                        {mobileAnnouncements.map(item => (
                            <AnnouncementCard
                                key={item.id}
                                announcement={item}
                                isRead={readAnnouncementIds.has(item.id)}
                                onClick={handleRowClick}
                                onSaveToggle={handleSaveToggle}
                                onShare={(item) => alert(`Sharing mock for ${item.id}`)}
                                onDownload={(item) => alert(`Downloading mock for ${item.id}`)}
                            />
                        ))}
                    </div>
                ) : <EmptyStateWithDateFilter message="No announcements found for this category." />}
                
                 {isLoadingMore && (
                    <div className="py-4 flex justify-center items-center">
                        <IconLoader className="w-6 h-6 animate-spin text-gray-500" />
                    </div>
                )}
                <div ref={observerTarget} />
                {!isLoadingMore && visibleMobileItems >= filteredAnnouncements.length && filteredAnnouncements.length > 0 && (
                    <EndOfFeed />
                )}
            </div>

            <DetailsSidePanel
                item={selectedAnnouncement}
                itemType={'ANNOUNCEMENT'}
                isVisible={isPanelVisible}
                onClose={closePanel}
                onSave={handlePanelSave}
                onShare={(item, type) => alert(`Share for ${type} ID ${item.id} clicked.`)}
                onDownload={(item, type) => alert(`Downloading PDF for ${type} ID ${item.id} (mock).`)}
            />
            <SaveActionModals />
        </div>
    );
};

export default CategoryPage;