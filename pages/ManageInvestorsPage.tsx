
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { Investor } from '../types';
import { IconCheck, IconPlus, IconSearch, RoutesPath } from '../constants';
import Button from '../components/ui/Button';

// Mock data for discovery categories
const mockInvestorCategories: { [key: string]: Omit<Investor, 'id'>[] } = {
    'Mutual Funds': [
        { primary_name: 'HDFC Mutual Fund' },
        { primary_name: 'ICICI Prudential Mutual Fund' },
        { primary_name: 'SBI Mutual Fund' },
    ],
    'FIIs': [
        { primary_name: 'Government of Singapore' },
        { primary_name: 'Morgan Stanley Asia (Singapore) Pte.' },
    ],
    'PMS': [
        { primary_name: 'Marcellus Investment Managers' },
        { primary_name: 'ASK Investment Managers' },
    ],
    'AIF': [
        { primary_name: '360 ONE Asset Management' },
        { primary_name: 'Avendus Future Leaders Fund' },
    ],
    'Large Investors': [
        { primary_name: 'Ashish Kacholia' },
        { primary_name: 'Mukul Agrawal' },
        { primary_name: 'Rakesh Jhunjhunwala Estate' },
        { primary_name: 'Radhakishan Damani' },
        { primary_name: 'Vijay Kedia' },
    ],
    'Small Cap Investors': [
        { primary_name: 'Porinju Veliyath' },
        { primary_name: 'Anil Kumar Goel' },
        { primary_name: 'Dolly Khanna' },
    ],
};

const InvestorRow: React.FC<{ investor: Investor }> = ({ investor }) => {
    const { followedInvestorIds, toggleFollowInvestor } = useAppContext();
    const isFollowing = followedInvestorIds.has(investor.id);
    return (
        <div className="flex items-center justify-between p-3 bg-white hover:bg-gray-50 transition-colors">
            <div>
                <Link to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}`} className="text-sm font-medium text-blue-600 hover:underline">
                    {investor.primary_name}
                </Link>
                {investor.aliases && investor.aliases.length > 0 && (
                    <span className="ml-2 text-xs text-gray-500">
                        ({investor.aliases.join(', ')})
                    </span>
                )}
            </div>
            <Button
                size="sm"
                variant={isFollowing ? 'secondary' : 'primary'}
                onClick={() => toggleFollowInvestor(investor.id)}
                leftIcon={isFollowing ? <IconCheck className="w-4 h-4" /> : <IconPlus className="w-4 h-4" />}
            >
                {isFollowing ? 'Following' : 'Follow'}
            </Button>
        </div>
    );
};

const ManageInvestorsPage: React.FC = () => {
    const { investors, followedInvestorIds } = useAppContext();
    
    const TABS = ['My Followed Investors', 'All Investors', ...Object.keys(mockInvestorCategories)];
    const [activeTab, setActiveTab] = useState(TABS[0]);
    const [searchTerm, setSearchTerm] = useState('');

    const followedInvestorsList = useMemo(() => {
        return investors.filter(inv => followedInvestorIds.has(inv.id));
    }, [investors, followedInvestorIds]);

    const filteredData = useMemo(() => {
        let data: Investor[] = [];
        if (activeTab === 'My Followed Investors') {
            data = followedInvestorsList;
        } else if (activeTab === 'All Investors') {
            data = investors;
        } else {
            // Combine mock categories with master investor list to ensure correct objects are used
            const categoryInvestorNames = new Set((mockInvestorCategories[activeTab] || []).map(i => i.primary_name));
            data = investors.filter(i => categoryInvestorNames.has(i.primary_name));
        }

        if (searchTerm.trim() === '') {
            return data;
        }
        return data.filter(inv => inv.primary_name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [activeTab, followedInvestorsList, searchTerm, investors]);

    return (
        <div className="h-full flex flex-col">
            <h1 className="text-2xl font-bold text-gray-800 mb-6 hidden lg:block">Manage & Discover Investors</h1>

            {/* Desktop Layout */}
            <div className="hidden lg:flex flex-1 overflow-hidden">
                <div className="w-1/4 pr-4 border-r border-gray-200">
                    <nav className="flex flex-col space-y-1">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => {
                                    setActiveTab(tab);
                                    setSearchTerm('');
                                }}
                                className={`px-3 py-2 text-left text-sm font-medium rounded-md transition-colors w-full focus:outline-none ${
                                    activeTab === tab 
                                    ? 'bg-gray-100 text-gray-900 font-semibold'
                                    : 'text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="w-3/4 pl-4 flex flex-col">
                    <div className="relative mb-4 flex-shrink-0">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <IconSearch className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder={`Search in ${activeTab}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-white placeholder-gray-500 focus:outline-none focus:border-blue-500 sm:text-sm"
                        />
                    </div>
                    
                    <div className="flex-grow overflow-y-auto bg-gray-50 rounded-md border">
                        {filteredData.length > 0 ? (
                            <div className="divide-y divide-gray-200">
                                {filteredData.map(investor => <InvestorRow key={investor.id} investor={investor} />)}
                            </div>
                        ) : (
                             <div className="text-center py-10 text-gray-500">
                                <p>No investors found.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile Layout */}
            <div className="lg:hidden flex-1 flex flex-col overflow-hidden -mx-6 h-full">
                <div className="border-b border-gray-200 px-4">
                    <nav className="-mb-px flex space-x-4 overflow-x-auto hide-scrollbar">
                        {TABS.map(tab => (
                            <button
                                key={tab}
                                onClick={() => {
                                    setActiveTab(tab);
                                    setSearchTerm('');
                                }}
                                className={`whitespace-nowrap py-3 px-2 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === tab 
                                    ? 'border-blue-600 text-blue-700'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="relative my-4 flex-shrink-0 px-4">
                    <div className="absolute inset-y-0 left-0 pl-7 flex items-center pointer-events-none">
                        <IconSearch className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder={`Search in ${activeTab}...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md bg-white placeholder-gray-500 focus:outline-none focus:border-blue-500 sm:text-sm"
                    />
                </div>
                
                <div className="flex-grow overflow-y-auto">
                    {filteredData.length > 0 ? (
                        <div className="divide-y divide-gray-200">
                            {filteredData.map(investor => <InvestorRow key={investor.id} investor={investor} />)}
                        </div>
                    ) : (
                         <div className="text-center py-10 text-gray-500">
                            <p>No investors found.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ManageInvestorsPage;
