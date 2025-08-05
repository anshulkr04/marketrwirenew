import React, { useMemo, useState, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { Company, Investor, AnnouncementItem, AnyItem, SavedItemType, FinancialResult, LargeDeal } from '../types';
import { mockAnnouncements, mockInvestors, mockFinancialResults, mockLargeDeals } from '../services/mockData';
import { RoutesPath, IconChevronRight } from '../constants';
import DetailsSidePanel from '../components/ui/DetailsSidePanel';
import { useSaveAction } from '../hooks/useSaveAction';

// --- Card Components ---

const CompanyCard: React.FC<{ company: Company }> = ({ company }) => (
    <Link to={`${RoutesPath.COMPANY_PAGE_BASE}/${company.id}`} className="block p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm hover:border-blue-400 transition-all duration-200 h-full">
        <div className="flex justify-between items-center h-full">
            <div>
                <h3 className="font-semibold text-gray-800 truncate">{company.company_name}</h3>
                <p className="text-sm text-gray-500 truncate">{company.sector || company.industry}</p>
            </div>
            <IconChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
        </div>
    </Link>
);

const InvestorCard: React.FC<{ investor: Investor }> = ({ investor }) => (
     <Link to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}`} className="block p-4 bg-white border border-gray-200 rounded-lg hover:shadow-sm hover:border-blue-400 transition-all duration-200 h-full">
        <div className="flex justify-between items-center h-full">
            <div>
                <h3 className="font-semibold text-gray-800 truncate">{investor.primary_name}</h3>
                {investor.aliases && investor.aliases.length > 0 && <p className="text-sm text-gray-500 truncate">{investor.aliases.join(', ')}</p>}
            </div>
            <IconChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
        </div>
    </Link>
);

const AnnouncementResultCard: React.FC<{ announcement: AnnouncementItem, onClick: (item: AnyItem, type: SavedItemType) => void }> = ({ announcement, onClick }) => (
    <div onClick={() => onClick(announcement, 'ANNOUNCEMENT')} className="block p-4 bg-white cursor-pointer border border-gray-200 rounded-lg hover:shadow-sm hover:border-blue-400 transition-all duration-200 h-full flex flex-col">
        <p className="text-sm text-gray-800 leading-snug mb-3 flex-grow">{announcement.headline}</p>
        <div className="flex justify-between items-center mt-auto">
            <p className="text-xs text-gray-600 font-medium truncate">{announcement.company.company_name}</p>
            <p className="text-xs text-gray-500 flex-shrink-0 ml-2">{new Date(announcement.published_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</p>
        </div>
    </div>
);

const FinancialResultCard: React.FC<{ result: FinancialResult, onClick: (item: AnyItem, type: SavedItemType) => void }> = ({ result, onClick }) => (
    <div onClick={() => onClick(result, 'FINANCIAL_RESULT')} className="block p-4 bg-white cursor-pointer border border-gray-200 rounded-lg hover:shadow-sm hover:border-blue-400 transition-all duration-200 h-full flex flex-col">
        <p className="text-sm text-gray-800 leading-snug mb-3 flex-grow">{result.announcement.headline}</p>
        <div className="flex justify-between items-center mt-auto">
             <p className="text-xs text-gray-600 font-medium truncate">{result.company.company_name}</p>
             <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2 py-0.5 rounded-md flex-shrink-0">{result.period}</span>
        </div>
    </div>
);

const LargeDealCard: React.FC<{ deal: LargeDeal, onClick: (item: AnyItem, type: SavedItemType) => void }> = ({ deal, onClick }) => {
    const transactionText = deal.transaction_type === 'BUY' ? 'bought' : deal.transaction_type === 'SELL' ? 'sold' : deal.transaction_type.toLowerCase();
    const transactionPillClass = deal.transaction_type === 'BUY' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
    return (
        <div onClick={() => onClick(deal, 'LARGE_DEAL')} className="block p-4 bg-white cursor-pointer border border-gray-200 rounded-lg hover:shadow-sm hover:border-blue-400 transition-all duration-200 h-full flex flex-col">
            <p className="text-sm text-gray-800 leading-snug mb-3 flex-grow">{deal.entity_name} {transactionText} shares of {deal.company.company_name}</p>
            <div className="flex justify-between items-center mt-auto">
                <p className="text-xs text-gray-600 font-medium truncate">Value: {deal.value_cr.toFixed(2)} Cr</p>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-md ${transactionPillClass} flex-shrink-0`}>{deal.transaction_type}</span>
            </div>
        </div>
    );
};


// --- Section Component ---
const SearchResultSection: React.FC<{ title: string; count: number; onViewAll: () => void; children: React.ReactNode; }> = ({ title, count, onViewAll, children }) => (
    <section>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
            <button onClick={onViewAll} className="text-sm font-medium text-blue-600 hover:underline">
                View All ({count})
            </button>
        </div>
        {children}
    </section>
);


// --- Main Page ---
const SearchPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    const [activeTab, setActiveTab] = useState('All');
    const tabsRef = useRef<HTMLDivElement>(null);

    const [selectedItem, setSelectedItem] = useState<{ item: AnyItem; type: SavedItemType } | null>(null);
    const [isPanelVisible, setPanelVisible] = useState(false);
    const { openSaveModal, SaveActionModals } = useSaveAction();

    const { companies } = useAppContext();
    const announcements = mockAnnouncements;
    const investors = mockInvestors;
    const financialResults = mockFinancialResults;
    const largeDeals = mockLargeDeals;

    const searchResults = useMemo(() => {
        if (!query.trim()) {
            return { companies: [], investors: [], announcements: [], financialResults: [], largeDeals: [] };
        }
        const lowerCaseQuery = query.trim().toLowerCase();
        return {
            companies: companies.filter(c => c.company_name.toLowerCase().includes(lowerCaseQuery) || c.nse_code?.toLowerCase().includes(lowerCaseQuery) || c.bse_code?.toLowerCase().includes(lowerCaseQuery)),
            investors: investors.filter(i => i.primary_name.toLowerCase().includes(lowerCaseQuery) || i.aliases?.some(a => a.toLowerCase().includes(lowerCaseQuery))),
            announcements: announcements.filter(a => a.headline.toLowerCase().includes(lowerCaseQuery) || (a.ai_summary && a.ai_summary.toLowerCase().includes(lowerCaseQuery))),
            financialResults: financialResults.filter(fr => fr.company.company_name.toLowerCase().includes(lowerCaseQuery) || fr.announcement.headline.toLowerCase().includes(lowerCaseQuery)),
            largeDeals: largeDeals.filter(ld => ld.company.company_name.toLowerCase().includes(lowerCaseQuery) || ld.entity_name.toLowerCase().includes(lowerCaseQuery))
        };
    }, [query, companies, investors, announcements, financialResults, largeDeals]);
    
    const TABS_CONFIG = useMemo(() => [
        { key: 'All', label: 'All' },
        { key: 'Companies', label: 'Companies', data: searchResults.companies },
        { key: 'Investors', label: 'Investors', data: searchResults.investors },
        { key: 'Announcements', label: 'Announcements', data: searchResults.announcements },
        { key: 'Financial Results', label: 'Financial Results', data: searchResults.financialResults },
        { key: 'Large Deals', label: 'Large Deals', data: searchResults.largeDeals },
    ], [searchResults]);
    
    const totalResults = TABS_CONFIG.slice(1).reduce((sum, tab) => sum + tab.data.length, 0);

    const handleItemClick = useCallback((item: AnyItem, itemType: SavedItemType) => {
        setSelectedItem({ item, type: itemType });
        setPanelVisible(true);
    }, []);

    const closePanel = useCallback(() => {
        setPanelVisible(false);
        const timer = setTimeout(() => setSelectedItem(null), 300);
        return () => clearTimeout(timer);
    }, []);

    const handleViewAllClick = useCallback((tabKey: string) => {
        setActiveTab(tabKey);
        // For mobile, scroll the tab into view
        const tabElement = tabsRef.current?.querySelector(`[data-tab-key="${tabKey}"]`);
        tabElement?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }, []);
    
    if (!query.trim()) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-10 bg-white rounded-lg">
                <h1 className="text-2xl font-semibold text-gray-700">Search the Market</h1>
                <p className="text-gray-500 mt-2">Enter a company, investor, or keyword in the search bar above to begin.</p>
            </div>
        );
    }

    const renderResultsGrid = (items: AnyItem[], CardComponent: React.ElementType, propName: string) => (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item, index) => (
                <div key={`${item.id}-${index}`} className="animate-fadeInUp" style={{ animationDelay: `${index * 40}ms` }}>
                    <CardComponent {...{ [propName]: item, onClick: handleItemClick }} />
                </div>
            ))}
        </div>
    );
    
    const renderContent = () => {
        if (activeTab === 'All') {
            return (
                <div className="space-y-8">
                    {searchResults.companies.length > 0 && (
                        <SearchResultSection title="Companies" count={searchResults.companies.length} onViewAll={() => handleViewAllClick('Companies')}>
                            {renderResultsGrid(searchResults.companies.slice(0, 6), CompanyCard, 'company')}
                        </SearchResultSection>
                    )}
                    {searchResults.investors.length > 0 && (
                        <SearchResultSection title="Investors" count={searchResults.investors.length} onViewAll={() => handleViewAllClick('Investors')}>
                            {renderResultsGrid(searchResults.investors.slice(0, 6), InvestorCard, 'investor')}
                        </SearchResultSection>
                    )}
                    {searchResults.announcements.length > 0 && (
                        <SearchResultSection title="Announcements" count={searchResults.announcements.length} onViewAll={() => handleViewAllClick('Announcements')}>
                            {renderResultsGrid(searchResults.announcements.slice(0, 6), AnnouncementResultCard, 'announcement')}
                        </SearchResultSection>
                    )}
                    {searchResults.financialResults.length > 0 && (
                        <SearchResultSection title="Financial Results" count={searchResults.financialResults.length} onViewAll={() => handleViewAllClick('Financial Results')}>
                            {renderResultsGrid(searchResults.financialResults.slice(0, 6), FinancialResultCard, 'result')}
                        </SearchResultSection>
                    )}
                    {searchResults.largeDeals.length > 0 && (
                        <SearchResultSection title="Large Deals" count={searchResults.largeDeals.length} onViewAll={() => handleViewAllClick('Large Deals')}>
                            {renderResultsGrid(searchResults.largeDeals.slice(0, 6), LargeDealCard, 'deal')}
                        </SearchResultSection>
                    )}
                </div>
            );
        }

        const activeTabData = TABS_CONFIG.find(t => t.key === activeTab)?.data;
        if (!activeTabData || activeTabData.length === 0) {
            return <div className="text-center py-10 text-gray-500"><p>No results in this category for "{query}".</p></div>;
        }

        switch (activeTab) {
            case 'Companies': return renderResultsGrid(activeTabData, CompanyCard, 'company');
            case 'Investors': return renderResultsGrid(activeTabData, InvestorCard, 'investor');
            case 'Announcements': return renderResultsGrid(activeTabData, AnnouncementResultCard, 'announcement');
            case 'Financial Results': return renderResultsGrid(activeTabData, FinancialResultCard, 'result');
            case 'Large Deals': return renderResultsGrid(activeTabData, LargeDealCard, 'deal');
            default: return null;
        }
    };

    return (
        <div className="h-full flex flex-col">
            <h1 className="hidden lg:block text-2xl font-bold text-gray-800 mb-4 px-1">
                Search Results for "{query}"
            </h1>
            
            <div className="flex-shrink-0 border-b border-gray-200 mt-2 lg:mt-0">
                <nav ref={tabsRef} className="flex items-center space-x-2 overflow-x-auto hide-scrollbar px-4 lg:px-0 pb-4">
                    {TABS_CONFIG.map(tab => {
                         const count = tab.key === 'All' ? totalResults : (tab.data?.length || 0);
                         const isActive = activeTab === tab.key;
                         if (count === 0 && tab.key !== 'All') return null;
                         return (
                            <button
                                key={tab.key}
                                data-tab-key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`inline-flex items-center space-x-2 rounded-md border px-3 py-1.5 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500 ${
                                    isActive
                                        ? 'bg-white border-gray-300 shadow-sm text-gray-800'
                                        : 'border-transparent text-gray-500 hover:bg-gray-100'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-xs font-bold ${
                                    isActive ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-600'
                                }`}>
                                    {count}
                                </span>
                            </button>
                         )
                    })}
                </nav>
            </div>
            
            {totalResults === 0 ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center p-10">
                    <h2 className="text-xl font-semibold text-gray-700">No Results Found</h2>
                    <p className="text-gray-500 mt-2">Your search for "<strong>{query}</strong>" did not match any documents.</p>
                </div>
            ) : (
                 <div className="flex-grow overflow-y-auto space-y-8 pt-6 px-4 lg:px-0">
                    {renderContent()}
                </div>
            )}
             
            <DetailsSidePanel
                item={selectedItem?.item}
                itemType={selectedItem?.type}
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

export default SearchPage;