
import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Routes, Route, Navigate, useLocation, useSearchParams, useNavigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import DashboardPage from './pages/DashboardPage';
import MarketDataPage from './pages/MarketDataPage';
import SmartMoneyPage from './pages/SmartMoneyPage';
import WatchlistPage from './pages/WatchlistPage';
import SavedPage from './pages/SavedPage';
import NotFoundPage from './pages/NotFoundPage';
import InvestorProfilePage from './pages/InvestorProfilePage';
import CompanyPage from './pages/CompanyPage';
import ManageInvestorsPage from './pages/ManageInvestorsPage';
import SearchPage from './pages/SearchPage';
import CategoryPage from './pages/CategoryPage';
import CategoryGuidePage from './pages/CategoryGuidePage';
import DemergerGuidePage from './pages/DemergerGuidePage';
import { useAppContext } from './contexts/AppContext';
import { NavItems, RoutesPath, IconUserPlus, FilterCategoriesData, IconInfoCircle, IconStar, IconStarFilled, TABS_CONFIG_MARKET_FEED, TABS_CONFIG_SAVED, TABS_CONFIG_SMART_MONEY } from './constants';
import { PageName } from './types';
import BottomNavBar from './components/layout/BottomNavBar';
import MobileNavSheet from './components/layout/MobileNavSheet';
import MobileSearch from './components/layout/MobileSearch';
import MobileFilterSheet from './components/layout/MobileFilterSheet';
import MobileTopBar from './components/layout/MobileTopBar';
import Snackbar from './components/ui/Snackbar';
import InfoModal from './components/ui/InfoModal';
import DesktopSearchModal from './components/layout/DesktopSearchModal';
import MobileSubNavSheet from './components/layout/MobileSubNavSheet';

// This component will update the current page in context whenever route changes.
const RouteChangeHandler: React.FC<{ page: PageName }> = ({ page }) => {
  const { setCurrentPage } = useAppContext();
  const location = useLocation();
  React.useEffect(() => {
    setCurrentPage(page);
  }, [page, setCurrentPage, location]);
  return null;
};

const AppContent: React.FC = () => {
  const { isSidebarOpen, isFilterAvailable, activeFilterCount, toggleMobileFilter, isMobileFilterOpen, currentPage, investors, followedInvestorIds, toggleFollowInvestor, isDesktopSearchOpen, toggleDesktopSearch } = useAppContext();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileSubNavOpen, setIsMobileSubNavOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, action?: { label: string, onClick: () => void } }>({ open: false, message: '' });
  const [infoModal, setInfoModal] = useState<{ open: boolean, title: string, items: string[] }>({ open: false, title: '', items: [] });

  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // --- Mobile Top Bar State & Logic ---
  const [isMobileTopBarVisible, setIsMobileTopBarVisible] = useState(true);
  const lastScrollY = useRef(0);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  const handleScroll = useCallback(() => {
    if (!mainScrollRef.current) return;
    const currentScrollY = mainScrollRef.current.scrollTop;

    // Standard behavior: hide on scroll down, show on scroll up
    if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
      setIsMobileTopBarVisible(false); // scrolling down
    } else if (currentScrollY < lastScrollY.current) {
      setIsMobileTopBarVisible(true); // scrolling up
    }
    lastScrollY.current = currentScrollY;
  }, []);

  useEffect(() => {
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainScrollRef.current = mainEl;
      mainEl.addEventListener('scroll', handleScroll);
      return () => {
        mainEl.removeEventListener('scroll', handleScroll);
      };
    }
  }, [handleScroll]);

  const subNavConfig = useMemo(() => {
    if (location.pathname === RoutesPath.MARKET_FEED) {
        return {
            tabs: TABS_CONFIG_MARKET_FEED,
            pageName: 'Market Feed'
        };
    }
    if (location.pathname === RoutesPath.SAVED) {
        return {
            tabs: TABS_CONFIG_SAVED,
            pageName: 'Saved'
        };
    }
    if (location.pathname.startsWith(RoutesPath.SMART_MONEY)) { // this is INVESTOR_PROFILE_BASE
       return {
           tabs: TABS_CONFIG_SMART_MONEY,
           pageName: 'Smart Money' // will be overridden for profiles
       };
    }
    return null;
  }, [location.pathname]);

  const pageTitle = useMemo(() => {
    const path = location.pathname;
    const activeSubTabKey = searchParams.get('tab');

    if (subNavConfig) {
        const defaultTabKey = subNavConfig.tabs[0].key;
        const currentTabKey = activeSubTabKey || defaultTabKey;
        const activeTab = subNavConfig.tabs.find(t => t.key === currentTabKey);
        
        // Specific override for investor profile page title
        if (path.startsWith(RoutesPath.INVESTOR_PROFILE_BASE + '/') && path !== RoutesPath.SMART_MONEY) {
            const investorId = parseInt(path.substring(RoutesPath.INVESTOR_PROFILE_BASE.length + 1), 10);
            const investor = investors.find(i => i.id === investorId);
            if (investor) {
                return (
                    <div className="text-center leading-tight">
                        <div className="text-xs font-normal text-gray-500 truncate">{investor.primary_name}</div>
                        <div className="text-base font-semibold truncate">{activeTab?.name || subNavConfig.pageName}</div>
                    </div>
                );
            }
        }

        return (
            <div className="text-center leading-tight">
                <div className="text-xs font-normal text-gray-500">{subNavConfig.pageName}</div>
                <div className="text-base font-semibold truncate">{activeTab?.name || subNavConfig.pageName}</div>
            </div>
        );
    }
    
    // Specific override for search page
    if (path === RoutesPath.SEARCH) {
      const query = searchParams.get('q');
      return query ? `Search: "${query}"` : 'Search Results';
    }
    
    // Specific override for category page
    if (path.startsWith(RoutesPath.CATEGORY_PAGE_BASE + '/')) {
        const categoryValue = path.substring(RoutesPath.CATEGORY_PAGE_BASE.length + 1);
        const categoryInfo = FilterCategoriesData.flatMap(g => g.subCategories).find(s => s.value === categoryValue);
        if (categoryInfo) {
            return (
                <div className="text-center leading-tight">
                    <div className="text-xs font-normal text-gray-500">Announcements</div>
                    <div className="text-base font-semibold truncate">{categoryInfo.name}</div>
                </div>
            );
        }
        return 'Category';
    }

    const navItem = NavItems.find(item => item.pageId === currentPage);
    if (navItem) return navItem.name;

    // Handle pages not in NavItems
    if (path.startsWith(RoutesPath.COMPANY_PAGE_BASE + '/')) {
      const companyId = parseInt(path.substring(RoutesPath.COMPANY_PAGE_BASE.length + 1), 10);
      const company = investors.find(i => i.id === companyId);
      return company?.primary_name || 'Company Profile';
    }

    if (path.startsWith(RoutesPath.CATEGORY_GUIDE_BASE + '/')) {
      const categoryValue = path.substring(RoutesPath.CATEGORY_GUIDE_BASE.length + 1);
      const categoryInfo = FilterCategoriesData.flatMap(g => g.subCategories).find(s => s.value === categoryValue);
      return categoryInfo ? `${categoryInfo.name} Guide` : 'Category Guide';
    }

    switch (currentPage) {
        case 'manage_investors': return 'Manage Investors';
        case 'not_found': return 'Page Not Found';
        default: return 'MarketWire';
    }
  }, [currentPage, location.pathname, searchParams, investors, subNavConfig]);

  const handleFollowToggle = useCallback((investorId: number) => {
    const isCurrentlyFollowing = followedInvestorIds.has(investorId);
    toggleFollowInvestor(investorId);

    // Show snackbar only when following, not when unfollowing
    if (!isCurrentlyFollowing) {
        const investor = investors.find(i => i.id === investorId);
        if (investor && investor.aliases && investor.aliases.length > 0) {
            const aliasCount = investor.aliases.length;
            setSnackbar({
                open: true,
                message: `Now following. You also track ${aliasCount} related entit${aliasCount > 1 ? 'ies' : 'y'}.`,
                action: {
                    label: 'VIEW',
                    onClick: () => {
                        setSnackbar(prev => ({ ...prev, open: false })); // Close snackbar when opening modal
                        setInfoModal({
                            open: true,
                            title: `Related Entities for ${investor.primary_name}`,
                            items: investor.aliases || []
                        });
                    }
                }
            });
        }
    }
  }, [followedInvestorIds, toggleFollowInvestor, investors]);

  const rightAction = useMemo(() => {
    const path = location.pathname;

    if (currentPage === 'smart_money' && path === RoutesPath.SMART_MONEY) {
        return {
            icon: <IconUserPlus className="w-6 h-6" />,
            onClick: () => navigate(RoutesPath.MANAGE_INVESTORS),
            ariaLabel: 'Manage followed investors'
        };
    }

    if (path.startsWith(RoutesPath.INVESTOR_PROFILE_BASE + '/') && path !== RoutesPath.SMART_MONEY) {
        const investorId = parseInt(path.substring(RoutesPath.INVESTOR_PROFILE_BASE.length + 1), 10);
        if (!isNaN(investorId)) {
            const isFollowing = followedInvestorIds.has(investorId);
            return {
                icon: isFollowing ? <IconStarFilled className="w-6 h-6 text-yellow-500" /> : <IconStar className="w-6 h-6" />,
                onClick: () => handleFollowToggle(investorId),
                ariaLabel: isFollowing ? 'Unfollow investor' : 'Follow investor'
            };
        }
    }

    if (path.startsWith(RoutesPath.CATEGORY_PAGE_BASE + '/')) {
        const categoryValue = path.substring(RoutesPath.CATEGORY_PAGE_BASE.length + 1);
        if (categoryValue) {
            return {
                icon: <IconInfoCircle className="w-6 h-6" />,
                onClick: () => navigate(`${RoutesPath.CATEGORY_GUIDE_BASE}/${categoryValue}`),
                ariaLabel: 'View category guide'
            };
        }
    }

    return undefined;
  }, [currentPage, location.pathname, navigate, followedInvestorIds, handleFollowToggle]);

  const handleSubNavTabClick = (tabKey: string) => {
      setSearchParams(prev => {
          prev.set('tab', tabKey);
          return prev;
      }, { replace: true });
      setIsMobileSubNavOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <div className={`h-full flex flex-col flex-1 overflow-hidden transition-all duration-300 ease-in-out ${isDesktopSearchOpen || isMobileSearchOpen ? 'blur-sm' : ''}`}>
        <MobileTopBar 
          title={pageTitle} 
          isVisible={isMobileTopBarVisible} 
          rightAction={rightAction}
          onTitleClick={subNavConfig ? () => setIsMobileSubNavOpen(true) : undefined} 
        />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          
          <main 
            className={`flex-1 overflow-y-auto bg-white transition-all duration-300 ease-in-out 
                      ${isSidebarOpen ? 'lg:ml-72' : 'ml-0'} 
                      pt-16 pb-16 lg:pt-6 lg:pb-0 
                      ${location.pathname === RoutesPath.DASHBOARD ? 'px-6' : 'px-0 lg:px-6'}`}
          >
            <Routes>
              <Route path="/" element={<Navigate to={RoutesPath.DASHBOARD} replace />} />
              <Route path={RoutesPath.DASHBOARD} element={<><RouteChangeHandler page="dashboard" /><DashboardPage /></>} />
              <Route path={RoutesPath.MARKET_FEED} element={<><RouteChangeHandler page="market_feed" /><MarketDataPage /></>} />
              <Route path={RoutesPath.SMART_MONEY} element={<><RouteChangeHandler page="smart_money" /><SmartMoneyPage /></>} />
              <Route path={RoutesPath.MANAGE_INVESTORS} element={<><RouteChangeHandler page="manage_investors" /><ManageInvestorsPage /></>} />
              <Route path={RoutesPath.INVESTOR_PROFILE} element={<><RouteChangeHandler page="smart_money" /><InvestorProfilePage /></>} />
              <Route path={RoutesPath.COMPANY_PAGE} element={<><RouteChangeHandler page="company_page" /><CompanyPage /></>} />
              <Route path={RoutesPath.CATEGORY_PAGE} element={<><RouteChangeHandler page="category_page" /><CategoryPage /></>} />
              <Route path={RoutesPath.DEMERGER_GUIDE} element={<><RouteChangeHandler page="category_guide" /><DemergerGuidePage /></>} />
              <Route path={RoutesPath.CATEGORY_GUIDE} element={<><RouteChangeHandler page="category_guide" /><CategoryGuidePage /></>} />
              <Route path={RoutesPath.WATCHLIST} element={<><RouteChangeHandler page="watchlist" /><WatchlistPage /></>} />
              <Route path={RoutesPath.SAVED} element={<><RouteChangeHandler page="saved" /><SavedPage /></>} />
              <Route path={RoutesPath.SEARCH} element={<><RouteChangeHandler page="search" /><SearchPage /></>} />
              <Route path="*" element={<><RouteChangeHandler page="not_found" /><NotFoundPage /></>} />
            </Routes>
          </main>
        </div>
        <BottomNavBar 
          onMenuClick={() => setIsMobileNavOpen(true)}
          onSearchClick={() => setIsMobileSearchOpen(true)}
          onFilterClick={toggleMobileFilter}
          isFilterAvailable={isFilterAvailable}
          activeFilterCount={activeFilterCount}
        />
      </div>

      <MobileNavSheet isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
      <MobileSearch isOpen={isMobileSearchOpen} onClose={() => setIsMobileSearchOpen(false)} />
      <MobileFilterSheet isOpen={isMobileFilterOpen} onClose={toggleMobileFilter} />
      {subNavConfig && (
        <MobileSubNavSheet
            isOpen={isMobileSubNavOpen}
            onClose={() => setIsMobileSubNavOpen(false)}
            tabs={subNavConfig.tabs}
            activeTabKey={searchParams.get('tab') || subNavConfig.tabs[0].key}
            onTabClick={handleSubNavTabClick}
        />
      )}
      <Snackbar 
          message={snackbar.message} 
          action={snackbar.action}
          isOpen={snackbar.open}
          onClose={() => setSnackbar({ open: false, message: '' })}
      />
      <InfoModal 
          title={infoModal.title}
          items={infoModal.items}
          isOpen={infoModal.open}
          onClose={() => setInfoModal({ open: false, title: '', items: [] })}
      />
      <DesktopSearchModal isOpen={isDesktopSearchOpen} onClose={toggleDesktopSearch} />
    </div>
  );
}

const App: React.FC = () => {
  return (
    <AppContent />
  );
};

export default App;
