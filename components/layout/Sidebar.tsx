import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { NavItems, IconChevronRight } from '../../constants';
import { useAppContext } from '../../contexts/AppContext';
import WatchlistFilter from '../filters/WatchlistFilter';
import SentimentFilter from '../filters/SentimentFilter';
import CategoryFilter from '../filters/CategoryFilter';
import MarketCapFilter from '../filters/MarketCapFilter';
import SectorFilter from '../filters/SectorFilter';
import DateRangeFilter from '../filters/DateRangeFilter';
import ActiveFiltersDisplay from '../filters/ActiveFiltersDisplay';
import SalesGrowthFilter from '../filters/SalesGrowthFilter';
import ProfitGrowthFilter from '../filters/ProfitGrowthFilter';
import CompanySearchFilter from '../filters/CompanySearchFilter';
import { FilterKey } from '../../contexts/AppContext';


const filterComponentMap: Record<FilterKey, React.ReactNode> = {
    date: <DateRangeFilter />,
    company: <CompanySearchFilter />,
    watchlist: <WatchlistFilter />,
    marketCap: <MarketCapFilter />,
    sector: <SectorFilter />,
    category: <CategoryFilter />,
    sentiment: <SentimentFilter />,
    salesGrowth: <SalesGrowthFilter />,
    profitGrowth: <ProfitGrowthFilter />,
};

const Sidebar: React.FC = () => {
  const { resetAllFilters, isSidebarOpen, isFilterAvailable, visibleFilters, currentUser, toggleDesktopSearch, isDesktopSearchOpen } = useAppContext();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const navLinks = NavItems.filter(item => item.pageId !== 'search');
  const searchItem = NavItems.find(item => item.pageId === 'search');

  return (
    <aside 
      className={`hidden lg:flex bg-white border-r border-gray-200 flex-col fixed top-0 left-0 h-screen transition-all duration-300 ease-in-out z-20
                 ${isSidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}
      aria-hidden={!isSidebarOpen}
    >
      <div 
        className={`flex flex-col h-full w-72 transition-opacity duration-200 ease-in-out ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-scroll sidebar-content-scroll">
          {/* Main Navigation */}
          <nav className="px-4 pt-6 space-y-1 mb-6">
            {navLinks.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={resetAllFilters}
                tabIndex={isSidebarOpen ? 0 : -1} 
                className={({ isActive }) =>
                  `flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors duration-150
                  ${isActive 
                    ? 'bg-gray-100 text-gray-900 font-semibold' 
                    : 'text-gray-600 hover:bg-gray-200 hover:text-gray-800'}`
                }
              >
                {({ isActive }) => (
                    <>
                        <span className="mr-3">{isActive ? item.activeIcon : item.icon}</span>
                        {item.name}
                    </>
                )}
              </NavLink>
            ))}
            {searchItem && (
                <button
                    onClick={toggleDesktopSearch}
                    tabIndex={isSidebarOpen ? 0 : -1}
                    className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors duration-150 w-full
                    ${isDesktopSearchOpen
                        ? 'bg-gray-100 text-gray-900 font-semibold'
                        : 'text-gray-600 hover:bg-gray-200 hover:text-gray-800'}`}
                >
                    <span className="mr-3">{isDesktopSearchOpen ? searchItem.activeIcon : searchItem.icon}</span>
                    {searchItem.name}
                </button>
            )}
          </nav>

          {/* Dynamic Filter Area */}
          {isFilterAvailable && (
            <div className="border-t border-gray-200">
              {/* Sticky Part */}
              <div className="sticky top-0 bg-white z-10 px-4 pt-4 pb-2 border-b border-gray-200">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Filters</h3>
                    <button 
                        onClick={resetAllFilters}
                        className="text-xs text-gray-600 hover:text-gray-900 font-medium bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-md transition-colors"
                        tabIndex={isSidebarOpen ? 0 : -1}
                    >
                        Reset All
                    </button>
                </div>
                <ActiveFiltersDisplay />
                {visibleFilters.includes('date') && <DateRangeFilter />}
              </div>

              {/* Scrollable Filters */}
              <div className="px-4 space-y-4 pt-4 pb-4">
                 {visibleFilters
                  .filter(key => key !== 'date')
                  .map(filterKey => (
                    <React.Fragment key={filterKey}>
                      {filterComponentMap[filterKey]}
                    </React.Fragment>
                  ))
                }
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 p-2 border-t border-gray-200 relative">
           {profileDropdownOpen && (
            <div className="absolute bottom-2 left-full ml-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
              <a href="#/account-settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Account Settings</a>
              <a href="#/logout" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Logout</a>
            </div>
          )}

          <button 
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center justify-between w-full p-1.5 rounded-md hover:bg-gray-200"
            aria-haspopup="true"
            aria-expanded={profileDropdownOpen}
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm">
                {currentUser?.full_name.charAt(0)}
              </div>
              <span className="text-sm font-medium text-gray-700 truncate">{currentUser?.full_name}</span>
            </div>
            <IconChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;