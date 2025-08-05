import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useParams, Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { mockAnnouncements as rawMockAnnouncements, mockLargeDeals as rawMockLargeDeals } from '../services/mockData';
import Button from '../components/ui/Button';
import { 
    IconCheck, IconBookmark, IconShare, IconDownload, RoutesPath, IconBookmarkFilled, 
    IconX, IconPlus, IconChevronDown, IconChevronUp, IconSelector, IconLoader, TABS_CONFIG_SMART_MONEY, IconUserPlus
} from '../constants';
import { Sentiment, AnnouncementItem, LargeDeal, AnyItem, SavedItemType, SavedItemContent } from '../types';
import DetailsSidePanel, { ItemDetailContent, Breadcrumbs } from '../components/ui/DetailsSidePanel';
import Pagination from '../components/ui/Pagination';
import LargeDealsTable from '../components/tables/LargeDealsTable';
import { useSaveAction } from '../hooks/useSaveAction';
import AnnouncementCard from '../components/cards/AnnouncementCard';
import LargeDealCard from '../components/cards/LargeDealCard';
import EndOfFeed from '../components/ui/EndOfFeed';
import EmptyStateWithDateFilter from '../components/ui/EmptyStateWithDateFilter';
import { FilterCategoriesData } from '../constants';
import DetailViewPanel from '../components/ui/DetailViewPanel';
import MasterDetailLayout from '../components/layout/MasterDetailLayout';

const ITEMS_PER_PAGE = 15;
const ANNOUNCEMENTS_PER_PAGE_DESKTOP = 20;

type SortConfig = { key: string | string[]; direction: 'ascending' | 'descending' } | null;

const formatNumber = (value: number | undefined | null) => {
    if (value === undefined || value === null) return 'N/A';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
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

const mockPriceChange = (id: number) => {
    const seededRandom = ((id * 1234567) % 2000) / 100 - 10; // -10 to +10
    const color = seededRandom >= 0 ? 'text-green-600' : 'text-red-600';
    const sign = seededRandom >= 0 ? '+' : '';
    return <span className={`font-semibold ${color}`}>{`${sign}${seededRandom.toFixed(2)}%`}</span>;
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


// --- Main Page Component ---
const InvestorProfilePage: React.FC = () => {
  const { investorId } = useParams<{ investorId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { 
    investors, 
    isItemSaved,
    getItemNotes,
    watchlists, selectedWatchlistFilters,
    selectedSentimentFilters,
    categoryFilters, showProceduralAdminNews,
    isSelectAllCategoriesActive,
    selectedMarketCapFilters,
    appliedManualMarketCapFilter,
    sectorFilters,
    customStartDate, customEndDate, dateRangeError,
    selectedCompanyFilters,
    setDataSourceForCounts,
  } = useAppContext();

  const [dataVersion, setDataVersion] = useState(0);
  const { openSaveModal, openUnsaveModal, SaveActionModals } = useSaveAction({ onUpdate: () => setDataVersion(v => v + 1) });
  
  const TABS = TABS_CONFIG_SMART_MONEY;
  const activeTab = searchParams.get('tab') || TABS[0].key;
  
  const [announcementsData, setAnnouncementsData] = useState<AnnouncementItem[]>([]);
  const [dealsData, setDealsData] = useState<LargeDeal[]>([]);
  
  const [selectedItem, setSelectedItem] = useState<{ item: AnyItem; type: SavedItemType } | null>(null);
  const [isPanelVisible, setPanelVisible] = useState(false);
  const [readAnnouncementIds, setReadAnnouncementIds] = useState<Set<number>>(new Set());

  // --- Mobile Infinite Scroll State ---
  const [visibleMobileItems, setVisibleMobileItems] = useState(ITEMS_PER_PAGE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  // --- Desktop Master-Detail State ---
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementItem | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<LargeDeal | null>(null);
  const [masterPanelWidth, setMasterPanelWidth] = useState(400);
  const [isResizing, setIsResizing] = useState(false);
  const masterPanelRef = useRef<HTMLDivElement | null>(null);
  const [dealsSort, setDealsSort] = useState('latest');
  
  // Desktop Announcements infinite scroll
  const [visibleDesktopItems, setVisibleDesktopItems] = useState(ANNOUNCEMENTS_PER_PAGE_DESKTOP);
  const [isDesktopLoadingMore, setIsDesktopLoadingMore] = useState(false);
  const desktopObserverTarget = useRef<HTMLDivElement | null>(null);
  const masterScrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Desktop Deals infinite scroll
  const [visibleDesktopDeals, setVisibleDesktopDeals] = useState(ITEMS_PER_PAGE);
  const [isDesktopDealsLoadingMore, setIsDesktopDealsLoadingMore] = useState(false);
  const desktopDealsObserverTarget = useRef<HTMLDivElement | null>(null);
  const masterDealsScrollContainerRef = useRef<HTMLDivElement | null>(null);

  const investor = useMemo(() => {
    return investors.find(i => i.id === Number(investorId));
  }, [investors, investorId]);

  useEffect(() => {
    mainScrollRef.current = document.querySelector('main');
  }, []);

  useEffect(() => {
    if (!investor) return;
    const hydratedAnnouncements = rawMockAnnouncements
      .filter(ann => ann.mentioned_investor_ids?.includes(investor.id))
      .map(ann => ({
        ...ann,
        isSaved: isItemSaved(ann.id, 'ANNOUNCEMENT'),
      }));
    setAnnouncementsData(hydratedAnnouncements);

    const hydratedDeals = rawMockLargeDeals
      .filter(deal => deal.linked_investor_id === investor.id)
      .map(deal => ({
        ...deal,
        isSaved: isItemSaved(deal.id, 'LARGE_DEAL'),
    }));
    setDealsData(hydratedDeals);
  }, [investor, isItemSaved, dataVersion]);
  
  useEffect(() => {
    if (!investor) return;
    if (activeTab === 'announcements') {
      setDataSourceForCounts(rawMockAnnouncements.filter(ann => ann.mentioned_investor_ids?.includes(investor.id)));
    } else {
      setDataSourceForCounts(rawMockLargeDeals.filter(deal => deal.linked_investor_id === investor.id && (deal.deal_type === 'BULK' || deal.deal_type === 'BLOCK')));
    }
  }, [activeTab, setDataSourceForCounts, investor]);

  useEffect(() => {
    setVisibleMobileItems(ITEMS_PER_PAGE);
    setIsLoadingMore(false);
    setVisibleDesktopItems(ANNOUNCEMENTS_PER_PAGE_DESKTOP);
    setIsDesktopLoadingMore(false);
    setSelectedAnnouncement(null);
    setSelectedDeal(null);
  }, [activeTab, selectedWatchlistFilters, selectedSentimentFilters, categoryFilters, selectedMarketCapFilters, appliedManualMarketCapFilter, sectorFilters, customStartDate, customEndDate, showProceduralAdminNews, selectedCompanyFilters]);
  
  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };
  
  const filteredAnnouncements = useMemo(() => {
      let items = [...announcementsData];
      
      if (!dateRangeError) {
          items = items.filter(ann => {
             const annDate = new Date(ann.published_at);
             const start = new Date(customStartDate);
             start.setHours(0,0,0,0);
             const end = new Date(customEndDate);
             end.setHours(23,59,59,999);
             return annDate >= start && annDate <= end;
         });
      }

      if (selectedWatchlistFilters.length > 0) {
          const companyIds = new Set(watchlists.filter(wl => selectedWatchlistFilters.includes(wl.id)).flatMap(wl => wl.companies));
          items = items.filter(ann => companyIds.has(ann.company_id));
      }
      if (selectedSentimentFilters.length > 0) items = items.filter(ann => selectedSentimentFilters.includes(ann.ai_sentiment));
      if (showProceduralAdminNews) {
          items = items.filter(ann => ann.category_value === "PROCEDURAL_ADMIN");
      } else {
          items = items.filter(ann => ann.category_value !== "PROCEDURAL_ADMIN");
          const checkedCategories = new Set(categoryFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
          if (checkedCategories.size > 0) items = items.filter(ann => checkedCategories.has(ann.category_value));
      }
      if (appliedManualMarketCapFilter) {
            const { min, max } = appliedManualMarketCapFilter;
            items = items.filter(item => {
                const marketCap = item.company.market_cap_cr;
                if (marketCap === undefined || marketCap === null) return false;
                const minOk = min === null || marketCap >= min;
                const maxOk = max === null || marketCap < max;
                return minOk && maxOk;
            });
        } else if (selectedMarketCapFilters.length > 0) {
          items = items.filter(item => {
              const marketCap = item.company.market_cap_cr;
              if (marketCap === undefined || marketCap === null) return false;
              return selectedMarketCapFilters.some(range => {
                  const { min, max } = range.value;
                  return (min === null || marketCap >= min) && (max === null || marketCap < max);
              });
          });
      }
      const checkedSectors = new Set(sectorFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
      if (checkedSectors.size > 0) items = items.filter(ann => ann.company.sector && checkedSectors.has(ann.company.sector));

      if (selectedCompanyFilters.length > 0) {
        const companyIds = new Set(selectedCompanyFilters.map(c => c.id));
        items = items.filter(item => companyIds.has(item.company.id));
      }
      
      return items.sort((a,b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  }, [announcementsData, customStartDate, customEndDate, dateRangeError, selectedWatchlistFilters, watchlists, selectedSentimentFilters, categoryFilters, showProceduralAdminNews, selectedMarketCapFilters, appliedManualMarketCapFilter, sectorFilters, selectedCompanyFilters]);

  const filteredDeals = useMemo(() => {
    let items = [...dealsData].filter(deal => deal.deal_type === 'BULK' || deal.deal_type === 'BLOCK');

    if (!dateRangeError) {
        items = items.filter(deal => {
           const dealDate = new Date(deal.deal_date);
           const start = new Date(customStartDate);
           start.setHours(0,0,0,0);
           const end = new Date(customEndDate);
           end.setHours(23,59,59,999);
           return dealDate >= start && dealDate <= end;
       });
    }

    if (selectedWatchlistFilters.length > 0) {
         const companyIds = new Set(watchlists.filter(wl => selectedWatchlistFilters.includes(wl.id)).flatMap(wl => wl.companies));
         items = items.filter(deal => companyIds.has(deal.company.id));
    }
    if (appliedManualMarketCapFilter) {
        const { min, max } = appliedManualMarketCapFilter;
        items = items.filter(item => {
            const marketCap = item.company.market_cap_cr;
            if (marketCap === undefined || marketCap === null) return false;
            const minOk = min === null || marketCap >= min;
            const maxOk = max === null || marketCap < max;
            return minOk && maxOk;
        });
    } else if (selectedMarketCapFilters.length > 0) {
        items = items.filter(item => {
            const marketCap = item.company.market_cap_cr;
            if (marketCap === undefined || marketCap === null) return false;
            return selectedMarketCapFilters.some(range => {
                const { min, max } = range.value;
                return (min === null || marketCap >= min) && (max === null || marketCap < max);
            });
        });
    }
    const checkedSectors = new Set(sectorFilters.flatMap(g => g.subCategories.filter(s => s.checked)).map(s => s.value));
    if (checkedSectors.size > 0) items = items.filter(deal => deal.company.sector && checkedSectors.has(deal.company.sector));

    if (selectedCompanyFilters.length > 0) {
      const companyIds = new Set(selectedCompanyFilters.map(c => c.id));
      items = items.filter(item => companyIds.has(item.company.id));
    }
    
    return items.map(deal => ({...deal, priceChangeSinceSaved: mockPriceChange(deal.id)}));
  }, [dealsData, customStartDate, customEndDate, dateRangeError, selectedWatchlistFilters, watchlists, selectedMarketCapFilters, appliedManualMarketCapFilter, sectorFilters, selectedCompanyFilters]);
  
  const dealsSortOptions = useMemo(() => [
      { value: 'latest', label: 'Latest' },
      { value: 'value_desc', label: 'Value: High to Low' },
      { value: 'value_asc', label: 'Value: Low to High' },
      { value: 'company_asc', label: 'Company Name (A-Z)' },
  ], []);

  const sortedDeals = useMemo(() => {
    const data = [...filteredDeals];
    data.sort((a,b) => {
        switch (dealsSort) {
            case 'value_desc':
                return b.value_cr - a.value_cr;
            case 'value_asc':
                return a.value_cr - b.value_cr;
            case 'company_asc':
                return a.company.company_name.localeCompare(b.company.company_name);
            case 'latest':
            default:
                return new Date(b.deal_date).getTime() - new Date(a.deal_date).getTime();
        }
    });
    return data;
  }, [filteredDeals, dealsSort]);


  const displayedAnnouncements = filteredAnnouncements;
  const desktopAnnouncements = useMemo(() => displayedAnnouncements.slice(0, visibleDesktopItems), [displayedAnnouncements, visibleDesktopItems]);
  const desktopDeals = useMemo(() => sortedDeals.slice(0, visibleDesktopDeals), [sortedDeals, visibleDesktopDeals]);

  const mobileData = useMemo(() => {
    const data = activeTab === 'announcements' ? displayedAnnouncements : sortedDeals;
    return data.slice(0, visibleMobileItems);
  }, [activeTab, displayedAnnouncements, sortedDeals, visibleMobileItems]);
  
  const loadMoreItems = useCallback(() => {
    const currentData = activeTab === 'announcements' ? displayedAnnouncements : sortedDeals;
    if (isLoadingMore || visibleMobileItems >= currentData.length) return;
    
    setIsLoadingMore(true);
    setTimeout(() => {
        setVisibleMobileItems(prev => prev + ITEMS_PER_PAGE);
        setIsLoadingMore(false);
    }, 500);
  }, [activeTab, isLoadingMore, visibleMobileItems, displayedAnnouncements, sortedDeals]);
  
   const loadMoreDesktopItems = useCallback(() => {
      if (isDesktopLoadingMore || visibleDesktopItems >= displayedAnnouncements.length) return;
      setIsDesktopLoadingMore(true);
      setTimeout(() => {
          setVisibleDesktopItems(prev => prev + ANNOUNCEMENTS_PER_PAGE_DESKTOP);
          setIsDesktopLoadingMore(false);
      }, 300);
  }, [isDesktopLoadingMore, visibleDesktopItems, displayedAnnouncements]);

  const loadMoreDesktopDeals = useCallback(() => {
    if (isDesktopDealsLoadingMore || visibleDesktopDeals >= sortedDeals.length) return;
    setIsDesktopDealsLoadingMore(true);
    setTimeout(() => {
        setVisibleDesktopDeals(prev => prev + ITEMS_PER_PAGE);
        setIsDesktopDealsLoadingMore(false);
    }, 300);
  }, [isDesktopDealsLoadingMore, visibleDesktopDeals, sortedDeals]);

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
        const scrollContainer = masterDealsScrollContainerRef.current;
        if (!scrollContainer) return;
        const observer = new IntersectionObserver(
            (entries) => { if (entries[0]?.isIntersecting) { loadMoreDesktopDeals(); } },
            { root: scrollContainer, rootMargin: '0px 0px 200px 0px', threshold: 0 }
        );
        const target = desktopDealsObserverTarget.current;
        if (target) observer.observe(target);
        return () => { if (target) observer.unobserve(target); };
    }, [loadMoreDesktopDeals]);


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

  const handleRowClick = useCallback((item: AnyItem, itemType: SavedItemType) => { 
    setSelectedItem({ item, type: itemType });
    if(itemType === 'ANNOUNCEMENT') {
      setSelectedAnnouncement(item as AnnouncementItem);
      setSelectedDeal(null);
      setReadAnnouncementIds(prev => new Set(prev).add(item.id));
    }
    if(itemType === 'LARGE_DEAL') {
      setSelectedDeal(item as LargeDeal);
      setSelectedAnnouncement(null);
    }
    if (window.matchMedia('(max-width: 1023px)').matches) {
        setPanelVisible(true);
    }
  }, []);
  const closePanel = useCallback(() => { setPanelVisible(false); setTimeout(() => setSelectedItem(null), 300) }, []);

  const handleSaveToggle = (item: AnyItem, itemType: SavedItemType) => {
    if (isItemSaved(item.id, itemType)) {
      openUnsaveModal(item, itemType);
    } else {
      openSaveModal(item, itemType);
    }
  };

  const handleShare = (item: AnyItem, itemType: SavedItemType) => alert(`Sharing mock for ${itemType}: ID ${item.id}`);
  const handleDownload = (item: AnyItem, itemType: SavedItemType) => alert(`Downloading mock for ${itemType}: ID ${item.id}`);
  
    const panelContent = useMemo(() => {
        if (!investor) return null;

        if (selectedAnnouncement) {
            const item = selectedAnnouncement;
            const { date, time } = formatDateTimeForListItem(item.published_at);
            const categoryInfo = FilterCategoriesData.flatMap(g => g.subCategories).find(s => s.value === item.category_value);
            const crumbs = [
                { name: 'Smart Money', path: RoutesPath.SMART_MONEY },
                { name: 'Announcements', path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}?tab=announcements`},
                { name: investor.primary_name, path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}` },
                categoryInfo ? { name: categoryInfo.name, path: `${RoutesPath.CATEGORY_PAGE_BASE}/${item.category_value}` } : null,
                { name: item.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${item.company.id}` }
            ].filter(Boolean) as { name: string; path: string }[];
            const note = getItemNotes(item.id, 'ANNOUNCEMENT');
            return { item, headline: item.headline, date, time, crumbs, note };
        } 
        
        if (selectedDeal) {
            const deal = selectedDeal;
            const { date, time } = formatDateTimestamp(deal.deal_date, 'date');
            const transactionText = deal.transaction_type === 'BUY' ? 'bought' : deal.transaction_type === 'SELL' ? 'sold' : 'transacted';
            const headline = `${deal.entity_name} ${transactionText} shares worth ₹${formatNumber(deal.value_cr)} Cr`;
            const tabName = deal.deal_type === 'INSIDER' ? 'Insider Trades' : 'Bulk & Block Deals';
            const tabKey = 'bulk-block-deals';

            const crumbs = [
                { name: 'Smart Money', path: RoutesPath.SMART_MONEY },
                { name: tabName, path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}?tab=${tabKey}`},
                { name: investor.primary_name, path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}`},
                { name: deal.company.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${deal.company.id}` }
            ].filter(Boolean) as { name: string; path: string }[];
            const note = getItemNotes(deal.id, 'LARGE_DEAL');
            return { item: deal, headline, date, time, crumbs, note };
        }

        return null;
        
    }, [selectedAnnouncement, selectedDeal, investor, getItemNotes]);

    const actionBtnClass = "flex items-center space-x-2 py-[5px] px-3 rounded border border-[#e5e5e5] bg-white text-xs font-normal cursor-pointer transition-all duration-150 ease text-[#666] hover:bg-gray-100";


  if (!investor) {
    return <Navigate to={RoutesPath.SMART_MONEY} replace />;
  }
  
  const renderContent = () => {
    const dataForCurrentTab = activeTab === 'announcements' ? filteredAnnouncements : sortedDeals;
    if (dataForCurrentTab.length === 0) {
        return <EmptyStateWithDateFilter message={`No ${activeTab.toLowerCase()} found for the selected filters.`} />
    }

    if (activeTab === 'announcements') {
      return (
          <>
              {/* Desktop View */}
              <div className="hidden lg:block h-full">
                   <MasterDetailLayout
                        masterHeader={<></>}
                        items={desktopAnnouncements}
                        allItems={filteredAnnouncements}
                        renderItem={(item, isSelected) => <AnnouncementListItem key={item.id} announcement={item} onClick={(item) => handleRowClick(item, 'ANNOUNCEMENT')} isSelected={isSelected} isRead={readAnnouncementIds.has(item.id)} />}
                        selectedItem={selectedAnnouncement}
                        onSelectItem={(item) => handleRowClick(item as AnnouncementItem, 'ANNOUNCEMENT')}
                        detailContent={
                             panelContent ? (
                                <DetailViewPanel
                                    breadcrumbs={<Breadcrumbs crumbs={panelContent.crumbs} />}
                                    title={panelContent.headline}
                                    metaInfo={<p className="text-sm text-black">{panelContent.date} - {panelContent.time}</p>}
                                    note={panelContent.note}
                                    actionButtons={
                                        <div className="flex items-center space-x-2">
                                            <button onClick={() => handleSaveToggle(panelContent.item, 'ANNOUNCEMENT')} className={actionBtnClass}>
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
                            ) : null
                        }
                        placeholderContent={<div className="flex items-center justify-center h-full text-center text-gray-500 p-4"><p>Select an announcement to view details.</p></div>}
                        onLoadMore={loadMoreDesktopItems}
                        isLoadingMore={isDesktopLoadingMore}
                        hasMore={visibleDesktopItems < displayedAnnouncements.length}
                        emptyState={<div className="p-8 text-center text-gray-500"><p>No announcements found.</p></div>}
                   />
              </div>
              {/* Mobile View */}
              <div className="lg:hidden p-2 bg-gray-50">
                    <div className="space-y-2">
                        {(mobileData as AnnouncementItem[]).map(item => (
                            <AnnouncementCard
                                key={item.id}
                                announcement={item}
                                isRead={readAnnouncementIds.has(item.id)}
                                onClick={(item) => handleRowClick(item, 'ANNOUNCEMENT')}
                                onSaveToggle={(item) => handleSaveToggle(item, 'ANNOUNCEMENT')}
                                onShare={(item) => alert(`Sharing mock for announcement: ${item.id}`)}
                                onDownload={(item) => alert(`Downloading mock for announcement: ${item.id}`)}
                                priceChangeSinceSaved={mockPriceChange(item.id)}
                            />
                        ))}
                    </div>
              </div>
          </>
      );
    } else {
      return (
          <div className="h-full flex flex-col">
            {/* Desktop View */}
            <div className="hidden lg:flex h-full">
               <MasterDetailLayout
                    masterHeader={
                        <div className="p-4 border-b border-gray-200">
                           <SortDropdown options={dealsSortOptions} value={dealsSort} onChange={setDealsSort} />
                        </div>
                    }
                    items={desktopDeals}
                    allItems={sortedDeals}
                    renderItem={(item, isSelected) => (
                        <LargeDealListItem
                            key={item.id}
                            deal={item}
                            onClick={(deal) => handleRowClick(deal, 'LARGE_DEAL')}
                            isSelected={isSelected}
                        />
                    )}
                    selectedItem={selectedDeal}
                    onSelectItem={(item) => handleRowClick(item as LargeDeal, 'LARGE_DEAL')}
                    detailContent={
                        panelContent ? (
                            <DetailViewPanel
                                breadcrumbs={<Breadcrumbs crumbs={panelContent.crumbs} />}
                                title={panelContent.headline}
                                metaInfo={<p className="text-sm text-black">{panelContent.date}</p>}
                                note={panelContent.note}
                                actionButtons={
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => handleSaveToggle(panelContent.item, 'LARGE_DEAL')} className={actionBtnClass}>
                                            {isItemSaved(panelContent.item.id, 'LARGE_DEAL') ? <IconBookmarkFilled className="w-4 h-4 text-blue-600"/> : <IconBookmark className="w-4 h-4"/>}
                                            <span>{isItemSaved(panelContent.item.id, 'LARGE_DEAL') ? 'Saved' : 'Save'}</span>
                                        </button>
                                        <button onClick={() => alert('share')} className={actionBtnClass}><IconShare className="w-4 h-4"/><span>Share</span></button>
                                    </div>
                                }
                            >
                                <ItemDetailContent item={panelContent.item} itemType="LARGE_DEAL" />
                            </DetailViewPanel>
                        ) : null
                    }
                    placeholderContent={<div className="flex items-center justify-center h-full text-center text-gray-500 p-4"><p>Select a deal from the left to view details.</p></div>}
                    onLoadMore={loadMoreDesktopDeals}
                    isLoadingMore={isDesktopDealsLoadingMore}
                    hasMore={visibleDesktopDeals < sortedDeals.length}
                    emptyState={<div className="p-8 text-center text-gray-500"><p>No deals found.</p></div>}
               />
            </div>
            {/* Mobile View */}
            <div className="lg:hidden p-2 bg-gray-50">
                <div className="space-y-2">
                    {(mobileData as LargeDeal[]).map(deal => (
                        <LargeDealCard
                            key={deal.id}
                            deal={deal}
                            onClick={(item) => handleRowClick(item, 'LARGE_DEAL')}
                            onSaveToggle={(item) => handleSaveToggle(item, 'LARGE_DEAL')}
                            onShare={(item) => alert(`Sharing mock for deal: ${item.id}`)}
                        />
                    ))}
                </div>
            </div>
        </div>
      );
    }
  };

  if (!investor) {
    return <Navigate to={RoutesPath.SMART_MONEY} replace />;
  }
  
  return (
    <div className="h-full flex flex-col">
       <header className="px-6 pt-0 lg:pt-0 mb-4 flex-shrink-0">
          <div className="flex justify-between items-start">
              <div>
                  <h1 className="text-2xl font-bold text-gray-800">{investor.primary_name}</h1>
                  {investor.aliases && investor.aliases.length > 0 && (
                      <div className="text-sm text-gray-500 mt-1">
                          Also known as: {investor.aliases.join(', ')}
                      </div>
                  )}
              </div>
              <div className="flex-shrink-0 hidden lg:block">
                  <Button 
                      onClick={() => navigate(RoutesPath.MANAGE_INVESTORS)} 
                      variant="secondary"
                      size="sm"
                      leftIcon={<IconUserPlus className="w-4 h-4" />}
                  >
                      Manage Investors
                  </Button>
              </div>
          </div>
      </header>
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-4 px-6 lg:px-0">
         <nav className="hidden lg:flex items-center space-x-2">
             {TABS.map((tab) => {
                const count = tab.key === 'announcements' ? filteredAnnouncements.length : sortedDeals.length;
                const isActive = activeTab === tab.key;
                return (
                    <button
                        key={tab.key}
                        onClick={() => handleTabChange(tab.key)}
                        className={`inline-flex items-center space-x-2 rounded-md border px-3 py-1.5 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 ${
                            isActive
                                ? 'bg-white border-gray-300 shadow-sm text-gray-800'
                                : 'border-transparent text-gray-500 hover:bg-gray-100'
                        }`}
                    >
                        <span>{tab.name}</span>
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                            isActive ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-600'
                        }`}>
                            {count}
                        </span>
                    </button>
                )
             })}
        </nav>
      </div>

      {/* Content */}
      <div className="flex-grow overflow-y-auto flex flex-col">
        <div className="flex-grow">
          {renderContent()}
        </div>
        
        {/* Mobile infinite scroll helpers */}
        <div className="lg:hidden">
            {isLoadingMore && (
                <div className="py-4 flex justify-center items-center">
                    <IconLoader className="w-6 h-6 animate-spin text-gray-500" />
                    <span className="sr-only">Loading more...</span>
                </div>
            )}
            <div ref={observerTarget} />
            {!isLoadingMore && visibleMobileItems >= (activeTab === 'announcements' ? filteredAnnouncements.length : sortedDeals.length) && (activeTab === 'announcements' ? filteredAnnouncements.length : sortedDeals.length) > 0 && (
                <EndOfFeed />
            )}
        </div>
      </div>

      <SaveActionModals />
      
      <DetailsSidePanel 
        item={selectedItem?.item ?? null} 
        itemType={selectedItem?.type ?? null} 
        isVisible={isPanelVisible} 
        onClose={closePanel} 
        onSave={openSaveModal} 
        onShare={(item, type) => alert(`Share for ${type} is not implemented`)} 
        onDownload={(item, type) => alert(`Downloading PDF for ${type} ID ${item.id} (mock).`)} 
      />
    </div>
  );
};

export default InvestorProfilePage;