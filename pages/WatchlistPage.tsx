import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { Watchlist as WatchlistType, Company, AnyItem, SavedItemType, AlertPreference, SavedItemContent } from '../types';
import { 
    IconPlus, IconEdit, IconX, IconSearch, 
    RoutesPath, IconFileImport, IconEye, IconBellOff, IconBrandWhatsapp,
    IconTrash, IconChevronDown, IconChevronUp, IconUpload, 
    IconCheck, IconListDetails, IconChartBar, IconUsers, IconCalendar, IconSettings, IconMail,
    IconSparkles, IconCheckCircle, IconInfoCircle
} from '../constants';
import Button from '../components/ui/Button';
import { FilterCategoriesData } from '../constants'; 
import { mockAnnouncements, mockFinancialResults, mockLargeDeals } from '../services/mockData';
import DetailsSidePanel from '../components/ui/DetailsSidePanel';
import { useSaveAction } from '../hooks/useSaveAction';

const MAX_WATCHLISTS = 10;
type EditTab = 'Settings' | 'Companies' | 'Categories';

const formatDateForFeed = (date: Date): string => {
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// --- Sub Components ---

const DeleteConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  watchlistName: string;
}> = ({ isOpen, onClose, onConfirm, watchlistName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <h2 id="delete-dialog-title" className="text-lg font-bold text-red-700 mb-2">Delete Watchlist</h2>
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to permanently delete the "<strong>{watchlistName}</strong>" watchlist? This action cannot be undone.
        </p>
        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Confirm Delete
          </Button>
        </div>
      </div>
    </div>
  );
};


const LatestActivityFeed: React.FC<{ watchlist: WatchlistType, onItemClick: (item: AnyItem, type: SavedItemType) => void }> = ({ watchlist, onItemClick }) => {
    const combinedFeed = useMemo(() => {
        const companyIds = new Set(watchlist.companies);
        const categoryValues = new Set(watchlist.categories);

        const hasCompanies = companyIds.size > 0;
        const hasCategories = categoryValues.size > 0;

        if (!hasCompanies && !hasCategories) return [];

        const filteredAnnouncements = mockAnnouncements
            .filter(item => {
                const companyMatch = hasCompanies && companyIds.has(item.company.id);
                const categoryMatch = hasCategories && categoryValues.has(item.category_value);

                if (hasCompanies && hasCategories) return companyMatch && categoryMatch;
                if (hasCompanies) return companyMatch;
                return categoryMatch;
            })
            .map(item => ({ id: `ann-${item.id}`, type: 'ANNOUNCEMENT' as const, date: new Date(item.published_at), content: item }));
        
        const filteredResults = hasCompanies ? mockFinancialResults
            .filter(item => companyIds.has(item.company_id))
            .map(item => ({ id: `res-${item.id}`, type: 'FINANCIAL_RESULT' as const, date: new Date(item.announcement.published_at), content: item})) : [];
            
        const filteredDeals = hasCompanies ? mockLargeDeals
            .filter(item => companyIds.has(item.company_id))
            .map(item => ({ id: `deal-${item.id}`, type: 'LARGE_DEAL' as const, date: new Date(item.deal_date), content: item})) : [];

        const combined = [...filteredAnnouncements, ...filteredResults, ...filteredDeals];
        combined.sort((a, b) => b.date.getTime() - a.date.getTime());
        return combined.slice(0, 30);
    }, [watchlist]);

    if (combinedFeed.length === 0) {
        return <p className="text-gray-500 py-6 text-center">No recent activity for this watchlist.</p>;
    }

    const getItemDisplayInfo = (item: { type: SavedItemType, content: AnyItem }) => {
        let headline = 'Unknown Item';
        let companyName = 'Unknown Company';
        let Icon = IconCalendar;
        const content = item.content as any;
        companyName = content.company.company_name;

        switch (item.type) {
            case 'ANNOUNCEMENT': headline = content.headline; Icon = IconListDetails; break;
            case 'FINANCIAL_RESULT': headline = `Financial Results - ${content.period}`; Icon = IconChartBar; break;
            case 'LARGE_DEAL': headline = `${content.deal_type} deal by ${content.entity_name}`; Icon = IconUsers; break;
            default: break;
        }
        return { headline, companyName, Icon };
    };

    return (
        <div className="space-y-3">
            {combinedFeed.map((item) => {
                 const { headline, companyName, Icon } = getItemDisplayInfo(item);
                 const formattedDate = formatDateForFeed(item.date);
                return (
                    <div key={item.id} onClick={() => onItemClick(item.content, item.type)} className="p-3 border border-gray-200 rounded-md hover:shadow-sm transition-shadow cursor-pointer">
                        <div className="flex items-start">
                            <Icon className="w-5 h-5 text-gray-400 mr-3 mt-1 flex-shrink-0" />
                            <div className="flex-grow">
                                <div className="flex justify-between items-center">
                                    <p className="text-sm font-medium text-gray-800">{companyName}</p>
                                    <p className="text-xs text-gray-500 flex-shrink-0 ml-2">{formattedDate}</p>
                                </div>
                                <p className="text-sm text-gray-600 mt-1">{headline}</p>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const EditCompaniesTab: React.FC<{ watchlist: WatchlistType, setWatchlist: (wl: WatchlistType) => void, onOpenImportModal: (type: 'csv' | 'paste') => void }> = ({ watchlist, setWatchlist, onOpenImportModal }) => {
    const { companies: allCompanies } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState<Company[]>([]);
    const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const searchContainerRef = useRef<HTMLDivElement>(null);
    const [selectedForDelete, setSelectedForDelete] = useState<Set<number>>(new Set());

    const trackedCompanies = useMemo(() => {
        const companyMap = new Map(allCompanies.map(c => [c.id, c]));
        return watchlist.companies.map(id => companyMap.get(id)).filter(Boolean) as Company[];
    }, [allCompanies, watchlist.companies]);

    useEffect(() => {
        if (searchTerm.trim().length > 1) {
            const lowerCaseQuery = searchTerm.toLowerCase();
            const selectedIds = new Set(watchlist.companies);
    
            const matchingCompanies = allCompanies
                .filter(c => 
                    !selectedIds.has(c.id) &&
                    (c.company_name.toLowerCase().includes(lowerCaseQuery) || 
                     c.nse_code?.toLowerCase().includes(lowerCaseQuery) ||
                     c.bse_code?.toLowerCase().includes(lowerCaseQuery))
                )
                .slice(0, 5);
            
            setSuggestions(matchingCompanies);
            setIsSuggestionsOpen(matchingCompanies.length > 0);
            setHighlightedIndex(-1);
        } else {
            setIsSuggestionsOpen(false);
            setSuggestions([]);
        }
    }, [searchTerm, allCompanies, watchlist.companies]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setIsSuggestionsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const addCompany = (company: Company) => {
        setWatchlist({ ...watchlist, companies: [company.id, ...watchlist.companies] });
        setSearchTerm('');
        setIsSuggestionsOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isSuggestionsOpen || suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedIndex(prev => (prev + 1) % suggestions.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
        } else if (e.key === 'Enter') {
          if (highlightedIndex > -1) {
            e.preventDefault();
            addCompany(suggestions[highlightedIndex]);
          }
        } else if (e.key === 'Escape') {
          setIsSuggestionsOpen(false);
        }
    };
    
    const removeCompany = (companyId: number) => {
        setWatchlist({ ...watchlist, companies: watchlist.companies.filter(id => id !== companyId) });
    };

    const handleBulkDelete = () => {
        setWatchlist({ ...watchlist, companies: watchlist.companies.filter(id => !selectedForDelete.has(id))});
        setSelectedForDelete(new Set());
    };
    
    const toggleSelectAllForDelete = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedForDelete(new Set(trackedCompanies.map(c => c.id)));
        } else {
            setSelectedForDelete(new Set());
        }
    };

    const toggleCompanyForDelete = (companyId: number) => {
        setSelectedForDelete(prev => {
            const newSet = new Set(prev);
            if (newSet.has(companyId)) newSet.delete(companyId);
            else newSet.add(companyId);
            return newSet;
        });
    };

    return (
        <div className="flex flex-col h-full">
            {/* Top section: Search and Import */}
            <div className="flex-shrink-0">
                <div>
                    <label htmlFor="company-search" className="block text-sm font-medium text-gray-700 mb-1">Search to add companies</label>
                    <div className="relative" ref={searchContainerRef}>
                        <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input 
                            id="company-search"
                            type="text"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            onKeyDown={handleKeyDown}
                            onFocus={() => { if (suggestions.length > 0) setIsSuggestionsOpen(true); }}
                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none"
                            placeholder="Search by name or NSE code..."
                            autoComplete="off"
                        />
                        {isSuggestionsOpen && (
                            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
                                {suggestions.map((c, index) => (
                                    <li key={c.id} 
                                        onClick={() => addCompany(c)} 
                                        onMouseEnter={() => setHighlightedIndex(index)}
                                        className={`px-3 py-2 cursor-pointer text-sm ${highlightedIndex === index ? 'bg-blue-100' : 'hover:bg-blue-50'}`}
                                        >
                                        {c.company_name} ({c.nse_code})
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                <div className="flex space-x-2 mt-4">
                    <Button size="sm" variant="secondary" onClick={() => onOpenImportModal('csv')} leftIcon={<IconUpload className="w-4 h-4"/>}>Upload CSV</Button>
                    <Button size="sm" variant="secondary" onClick={() => onOpenImportModal('paste')} leftIcon={<IconFileImport className="w-4 h-4"/>}>Paste Codes</Button>
                </div>
            </div>
            
            {/* Bottom section: Tracked companies list (this will grow) */}
            <div className="flex flex-col flex-grow mt-4 min-h-0">
                <h3 className="text-md font-medium text-gray-800 mb-2 flex-shrink-0">Tracked Companies ({trackedCompanies.length})</h3>
                {trackedCompanies.length > 0 && (
                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-t-md border-b flex-shrink-0">
                         <label className="flex items-center space-x-2 text-sm">
                            <input type="checkbox" onChange={toggleSelectAllForDelete} checked={selectedForDelete.size > 0 && selectedForDelete.size === trackedCompanies.length} className="focus:ring-0 focus:ring-offset-0"/>
                            <span>Select All</span>
                        </label>
                        {selectedForDelete.size > 0 && (
                            <Button size="sm" variant="danger" onClick={handleBulkDelete}>
                                Remove Selected ({selectedForDelete.size})
                            </Button>
                        )}
                    </div>
                )}
                <div className="border border-t-0 rounded-b-md flex-grow overflow-y-auto">
                    {trackedCompanies.length > 0 ? (
                        trackedCompanies.map(c => (
                            <div key={c.id} className="flex items-center justify-between p-2 border-b last:border-b-0">
                                <label className="flex items-center space-x-3 text-sm">
                                    <input type="checkbox" checked={selectedForDelete.has(c.id)} onChange={() => toggleCompanyForDelete(c.id)} className="focus:ring-0 focus:ring-offset-0"/>
                                    <span>{c.company_name}</span>
                                </label>
                                <button onClick={() => removeCompany(c.id)} className="p-1 rounded-full hover:bg-gray-200">
                                    <IconX className="w-4 h-4 text-gray-500" />
                                </button>
                            </div>
                        ))
                    ) : <p className="p-4 text-center text-gray-500 text-sm">No companies added yet.</p>}
                </div>
            </div>
        </div>
    );
};

const EditCategoriesTab: React.FC<{ watchlist: WatchlistType, setWatchlist: (wl: WatchlistType) => void }> = ({ watchlist, setWatchlist }) => {
    const [categories, setCategories] = useState(() => {
        return JSON.parse(JSON.stringify(FilterCategoriesData)).map((cat: any) => ({
            ...cat,
            expanded: true,
            subCategories: cat.subCategories.map((sub: any) => ({ ...sub, checked: watchlist.categories.includes(sub.value) }))
        }))
    });

    const handleToggle = (superCatName: string, subCatValue: string, isChecked: boolean) => {
        const newCategories = categories.map((sc: any) => {
            if (sc.name === superCatName) {
                return { ...sc, subCategories: sc.subCategories.map((sub: any) => sub.value === subCatValue ? {...sub, checked: isChecked} : sub) };
            }
            return sc;
        });
        setCategories(newCategories);
        const newSelectedValues = newCategories.flatMap((sc: any) => sc.subCategories.filter((sub: any) => sub.checked).map((sub: any) => sub.value));
        setWatchlist({ ...watchlist, categories: newSelectedValues });
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-gray-600">Select announcement categories to monitor for companies in this watchlist.</p>
             <div className="border rounded-md p-4 space-y-3 max-h-[600px] overflow-y-auto">
                {categories.map((cat: any) => (
                    <div key={cat.name}>
                        <h4 className="font-semibold text-sm mb-2">{cat.name}</h4>
                        <div className="grid grid-cols-2 gap-2 pl-2">
                            {cat.subCategories.map((sub: any) => (
                                <label key={sub.value} className="flex items-center space-x-2 text-sm">
                                    <input type="checkbox" checked={sub.checked} onChange={e => handleToggle(cat.name, sub.value, e.target.checked)} className="focus:ring-0 focus:ring-offset-0"/>
                                    <span>{sub.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


interface CommonItem {
    id: number | string;
    type: 'company' | 'category';
    name: string;
    watchlists: string[];
}

const WatchlistCleanupModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    commonCompanies: CommonItem[];
    commonCategories: CommonItem[];
    onUpdateWatchlists: React.Dispatch<React.SetStateAction<WatchlistType[]>>;
}> = ({ isOpen, onClose, commonCompanies, commonCategories, onUpdateWatchlists }) => {
    const [activeTab, setActiveTab] = useState<'Companies' | 'Categories'>('Companies');

    useEffect(() => {
        if (!isOpen) return;
        if (commonCompanies.length > 0) setActiveTab('Companies');
        else if (commonCategories.length > 0) setActiveTab('Categories');
    }, [isOpen, commonCompanies, commonCategories]);


    if (!isOpen) return null;
    
    const handleRemove = (itemId: number | string, itemType: 'company' | 'category', watchlistName: string) => {
        onUpdateWatchlists(prev => prev.map(wl => {
            if (wl.name === watchlistName) {
                const newWl = {...wl};
                if (itemType === 'company') {
                    newWl.companies = wl.companies.filter(cId => cId !== itemId);
                } else {
                    newWl.categories = wl.categories.filter(cVal => cVal !== itemId);
                }
                return newWl;
            }
            return wl;
        }));
    };

    const renderList = (items: CommonItem[]) => {
        if (items.length === 0) {
            return <p className="text-center text-gray-500 py-8">No common items found in this category.</p>;
        }
        return (
            <div className="divide-y divide-gray-200">
                {items.map(item => (
                    <div key={`${item.type}-${item.id}`} className="flex justify-between items-center py-3">
                        <span className="font-medium text-gray-800 text-sm flex-shrink-0 pr-4">{item.name}</span>
                        <div className="flex flex-wrap gap-1 justify-end">
                            {item.watchlists.map(wlName => (
                                <span key={wlName} className="inline-flex items-center text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full whitespace-nowrap">
                                    {wlName}
                                    <button
                                        onClick={() => handleRemove(item.id, item.type, wlName)}
                                        className="ml-1.5 p-0.5 rounded-full text-gray-500 hover:bg-gray-300 hover:text-gray-800"
                                        aria-label={`Remove ${item.name} from ${wlName}`}
                                    >
                                        <IconX className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    };
    
    const hasDuplicates = commonCompanies.length > 0 || commonCategories.length > 0;

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold text-gray-800">Watchlist Cleanup Helper</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><IconX className="w-5 h-5" /></button>
                </div>

                {hasDuplicates ? (
                    <>
                        <div className="p-4 border-b">
                            <p className="text-sm text-gray-600">
                               The following are present in multiple watchlists. Click the 'x' to remove an item from a specific watchlist.
                            </p>
                        </div>
                        <div className="p-4 border-b">
                             <nav className="flex space-x-4" aria-label="Tabs">
                                {commonCompanies.length > 0 && (
                                     <button onClick={() => setActiveTab('Companies')} className={`px-3 py-2 font-medium text-sm rounded-md ${activeTab === 'Companies' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}>
                                        Common Companies ({commonCompanies.length})
                                    </button>
                                )}
                               {commonCategories.length > 0 && (
                                     <button onClick={() => setActiveTab('Categories')} className={`px-3 py-2 font-medium text-sm rounded-md ${activeTab === 'Categories' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'}`}>
                                        Common Categories ({commonCategories.length})
                                    </button>
                               )}
                            </nav>
                        </div>
                        <div className="p-4 max-h-[60vh] overflow-y-auto">
                           {activeTab === 'Companies' ? renderList(commonCompanies) : renderList(commonCategories)}
                        </div>
                    </>
                ) : (
                    <div className="p-8 text-center">
                        <IconCheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-800">No Duplicates Found!</h3>
                        <p className="text-sm text-gray-600 mt-2">Your watchlists are clean. No companies or categories are duplicated across multiple watchlists.</p>
                    </div>
                )}
                
                <div className="p-4 bg-gray-50 flex justify-end">
                    <Button variant="primary" onClick={onClose}>Close</Button>
                </div>
            </div>
        </div>
    );
};


const WatchlistPage: React.FC = () => {
    const { watchlists, setWatchlists, companies } = useAppContext();
    const navigate = useNavigate();

    const [isLeftPaneCollapsed, setIsLeftPaneCollapsed] = useState(false);
    const [selectedWatchlistId, setSelectedWatchlistId] = useState<number | null>(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [watchlistInEdit, setWatchlistInEdit] = useState<WatchlistType | null>(null);
    const [initialEditTab, setInitialEditTab] = useState<EditTab>('Settings');

    const [isPanelVisible, setPanelVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState<{ item: AnyItem; type: SavedItemType } | null>(null);
    const nameInputRef = useRef<HTMLInputElement>(null);

    const [importModalState, setImportModalState] = useState<{ isOpen: boolean, type: 'csv' | 'paste' | null }>({ isOpen: false, type: null });
    const [isDeleteConfirmVisible, setIsDeleteConfirmVisible] = useState(false);
    const [isCleanupModalOpen, setIsCleanupModalOpen] = useState(false);

    const { openSaveModal, SaveActionModals } = useSaveAction();

    const selectedWatchlist = useMemo(() => watchlists.find(wl => wl.id === selectedWatchlistId), [watchlists, selectedWatchlistId]);

    const { commonCompanies, commonCategories } = useMemo(() => {
        const companyMap = new Map<number, string[]>();
        const categoryMap = new Map<string, string[]>();

        watchlists.forEach(wl => {
            wl.companies.forEach(companyId => {
                if (!companyMap.has(companyId)) companyMap.set(companyId, []);
                companyMap.get(companyId)!.push(wl.name);
            });
            wl.categories.forEach(categoryValue => {
                if (!categoryMap.has(categoryValue)) categoryMap.set(categoryValue, []);
                categoryMap.get(categoryValue)!.push(wl.name);
            });
        });

        const commonCompaniesData: CommonItem[] = Array.from(companyMap.entries())
            .filter(([, wlNames]) => wlNames.length > 1)
            .map(([companyId, wlNames]) => ({
                id: companyId,
                type: 'company',
                name: companies.find(c => c.id === companyId)?.company_name || `ID: ${companyId}`,
                watchlists: wlNames
            }));

        const allCategories = FilterCategoriesData.flatMap(c => c.subCategories);
        const commonCategoriesData: CommonItem[] = Array.from(categoryMap.entries())
            .filter(([, wlNames]) => wlNames.length > 1)
            .map(([categoryValue, wlNames]) => ({
                id: categoryValue,
                type: 'category',
                name: allCategories.find(c => c.value === categoryValue)?.name || categoryValue,
                watchlists: wlNames
            }));

        return { commonCompanies: commonCompaniesData, commonCategories: commonCategoriesData };
    }, [watchlists, companies]);


    useEffect(() => {
        if (watchlists.length > 0 && !selectedWatchlistId) {
            setSelectedWatchlistId(watchlists[0].id);
        } else if (watchlists.length === 0) {
            setSelectedWatchlistId(null);
        }
    }, [watchlists, selectedWatchlistId]);

    useEffect(() => {
        if (isEditMode && watchlistInEdit?.name === "Untitled Watchlist" && nameInputRef.current) {
            nameInputRef.current.focus();
            nameInputRef.current.select();
        }
    }, [isEditMode, watchlistInEdit]);
    
    const getWatchlistIcon = (wl: WatchlistType) => {
        switch (wl.alert_preference) {
            case 'instant':
                return <IconBrandWhatsapp className="w-5 h-5 text-gray-500 flex-shrink-0" />;
            case 'daily':
                return <IconMail className="w-5 h-5 text-gray-500 flex-shrink-0" />;
            case 'none':
                return <IconBellOff className="w-5 h-5 text-gray-500 flex-shrink-0" />;
            default:
                return <IconListDetails className="w-5 h-5 text-gray-500 flex-shrink-0" />;
        }
    };

    const handleCreateNew = () => {
        if (watchlists.length >= MAX_WATCHLISTS) {
            alert(`You can create a maximum of ${MAX_WATCHLISTS} watchlists.`);
            return;
        }
        const newWatchlist: WatchlistType = {
            id: 0, // 0 indicates a new, unsaved watchlist
            name: "Untitled Watchlist",
            companies: [],
            categories: [],
            superInvestors: [],
            is_smart_alerts: false,
            alert_preference: 'none',
            user_id: 1 // mock
        };
        setWatchlistInEdit(newWatchlist);
        setInitialEditTab('Settings');
        setIsEditMode(true);
        setSelectedWatchlistId(null); // Deselect any existing watchlist
    };

    const handleSelectWatchlist = (id: number) => {
        if (isEditMode) {
             if (!window.confirm('You have unsaved changes. Are you sure you want to discard them?')) {
                return;
            }
        }
        setSelectedWatchlistId(id);
        setIsEditMode(false);
    };

    const handleEdit = () => {
        if (selectedWatchlist) {
            setWatchlistInEdit(JSON.parse(JSON.stringify(selectedWatchlist)));
            setInitialEditTab('Settings');
            setIsEditMode(true);
        }
    };
    
    const handleSave = () => {
        if (!watchlistInEdit) return;
        if (watchlistInEdit.name.trim() === '') {
            alert('Watchlist name cannot be empty.');
            return;
        }
        if (watchlistInEdit.id === 0) { // New watchlist
            const newId = Date.now();
            const newWl = { ...watchlistInEdit, id: newId };
            setWatchlists(prev => [...prev, newWl]);
            setSelectedWatchlistId(newId);
        } else { // Existing
            setWatchlists(prev => prev.map(wl => wl.id === watchlistInEdit.id ? watchlistInEdit : wl));
            setSelectedWatchlistId(watchlistInEdit.id);
        }
        setIsEditMode(false);
    };

    const handleCancel = () => {
        setIsEditMode(false);
        setWatchlistInEdit(null);
        // If we were creating a new one, reselect the first available watchlist
        if (selectedWatchlistId === null && watchlists.length > 0) {
            setSelectedWatchlistId(watchlists[0].id);
        }
    };
    
    const requestDelete = () => {
        if (selectedWatchlist && !selectedWatchlist.is_smart_alerts) {
            setIsDeleteConfirmVisible(true);
        }
    };

    const handleConfirmDelete = () => {
        if (!selectedWatchlist) return;

        const currentId = selectedWatchlist.id;
        const currentIndex = watchlists.findIndex(wl => wl.id === currentId);
        
        const newWatchlists = watchlists.filter(wl => wl.id !== currentId);

        let nextSelectedId: number | null = null;
        if (newWatchlists.length > 0) {
            // If we deleted the last item, select the new last item. Otherwise, select the item at the same index.
            const newIndex = Math.min(currentIndex, newWatchlists.length - 1);
            nextSelectedId = newWatchlists[newIndex].id;
        }

        setWatchlists(newWatchlists);
        setSelectedWatchlistId(nextSelectedId);
        setIsDeleteConfirmVisible(false);
    };
    
    const handleActivityItemClick = useCallback((item: AnyItem, itemType: SavedItemType) => {
        setSelectedItem({ item, type: itemType });
        setPanelVisible(true);
    }, []);

    const closePanel = useCallback(() => {
        setPanelVisible(false);
        setTimeout(() => setSelectedItem(null), 300);
    }, []);
    
    const handleSaveFromPanel = useCallback((item: AnyItem, itemType: SavedItemType) => {
        openSaveModal(item, itemType);
    }, [openSaveModal]);

    const handleShareFromPanel = useCallback((item: AnyItem, itemType: SavedItemType) => {
        alert(`Sharing mock for ${itemType}: ID ${item.id}`);
    }, []);

    const openImportModal = (type: 'csv' | 'paste') => {
        setImportModalState({ isOpen: true, type });
    };
    
    const renderRightPane = () => {
        if (isEditMode && watchlistInEdit) {
            return <RightPaneEditMode watchlist={watchlistInEdit} setWatchlist={setWatchlistInEdit} onSave={handleSave} onCancel={handleCancel} nameInputRef={nameInputRef} onOpenImportModal={openImportModal} initialTab={initialEditTab} />;
        }
        if (selectedWatchlist) {
            return <RightPaneViewMode watchlist={selectedWatchlist} onEdit={handleEdit} onDelete={requestDelete} onItemClick={handleActivityItemClick} />;
        }
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <IconEye className="w-16 h-16 text-gray-300 mb-4" />
                <h2 className="text-xl font-semibold text-gray-700">No Watchlist Selected</h2>
                <p className="text-gray-500 mt-2">Create or select a watchlist to begin.</p>
            </div>
        );
    };

    return (
        <div className="flex h-full gap-6">
            <aside className={`bg-slate-50 border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out ${isLeftPaneCollapsed ? 'w-16' : 'w-72'}`}>
                <div className={`p-4 flex items-center ${isLeftPaneCollapsed ? 'justify-center' : 'justify-between'}`}>
                    {!isLeftPaneCollapsed && 
                        <div className="flex items-center space-x-2">
                            <h2 className="text-lg font-semibold text-gray-800">My Watchlists</h2>
                             <button title="Cleanup Helper" onClick={() => setIsCleanupModalOpen(true)} className="p-1 rounded-full hover:bg-gray-300">
                                <IconSparkles className="w-5 h-5 text-blue-600 hover:text-blue-700" />
                            </button>
                        </div>
                    }
                    <button onClick={() => setIsLeftPaneCollapsed(!isLeftPaneCollapsed)} className="p-1 rounded hover:bg-gray-200 focus:outline-none">
                        <IconChevronUp className={`w-5 h-5 transition-transform ${isLeftPaneCollapsed ? 'rotate-90' : '-rotate-90'}`} />
                    </button>
                </div>
                <div className="flex-grow space-y-1 overflow-y-auto px-2">
                    {watchlists.map(wl => (
                        <div key={wl.id} title={isLeftPaneCollapsed ? wl.name : ''} onClick={() => handleSelectWatchlist(wl.id)}
                             className={`p-2 rounded-md cursor-pointer flex items-center space-x-3 transition-colors ${selectedWatchlistId === wl.id && !isEditMode ? 'bg-blue-100' : 'hover:bg-gray-200'}`}>
                            {getWatchlistIcon(wl)}
                            {!isLeftPaneCollapsed && <span className={`font-medium text-sm truncate ${selectedWatchlistId === wl.id ? 'text-blue-700' : 'text-gray-700'}`}>{wl.name}</span>}
                        </div>
                    ))}
                </div>
                <div className="p-2 mt-auto">
                    <Button onClick={handleCreateNew} variant="primary" className="w-full">
                        {isLeftPaneCollapsed ? <IconPlus className="w-5 h-5"/> : 'Create New Watchlist'}
                    </Button>
                </div>
            </aside>
            
            <main className="flex-1 bg-white rounded-lg shadow h-full flex flex-col">
                {renderRightPane()}
            </main>
            
            <DetailsSidePanel
                item={selectedItem?.item}
                itemType={selectedItem?.type}
                isVisible={isPanelVisible}
                onClose={closePanel}
                onSave={handleSaveFromPanel}
                onShare={handleShareFromPanel}
                onDownload={(item, type) => alert(`Downloading PDF for ${type} ID ${item.id} (mock).`)}
            />
            
            <ImportCompaniesModal 
                isOpen={importModalState.isOpen} 
                type={importModalState.type} 
                onClose={() => setImportModalState({ isOpen: false, type: null })}
                onAddCompanies={(companyIds) => {
                    if (watchlistInEdit) {
                        const newCompanyIds = new Set([...watchlistInEdit.companies, ...companyIds]);
                        setWatchlistInEdit({...watchlistInEdit, companies: Array.from(newCompanyIds)});
                    }
                    setImportModalState({ isOpen: false, type: null });
                }}
            />
             <DeleteConfirmationModal
                isOpen={isDeleteConfirmVisible}
                onClose={() => setIsDeleteConfirmVisible(false)}
                onConfirm={handleConfirmDelete}
                watchlistName={selectedWatchlist?.name || ''}
            />
             <WatchlistCleanupModal
                isOpen={isCleanupModalOpen}
                onClose={() => setIsCleanupModalOpen(false)}
                commonCompanies={commonCompanies}
                commonCategories={commonCategories}
                onUpdateWatchlists={setWatchlists}
            />
            <SaveActionModals />
        </div>
    );
};

const RightPaneViewMode: React.FC<{ watchlist: WatchlistType, onEdit: () => void, onDelete: () => void, onItemClick: (item: AnyItem, type: SavedItemType) => void }> = ({ watchlist, onEdit, onDelete, onItemClick }) => {
    const navigate = useNavigate();
    const { companies } = useAppContext();
    const trackedCompanies = useMemo(() => companies.filter(c => watchlist.companies.includes(c.id)), [companies, watchlist.companies]);
    const trackedCategories = useMemo(() => {
        if(watchlist.categories.length === 0) return ["All Categories"];
        const allSubs = FilterCategoriesData.flatMap(c => c.subCategories);
        return watchlist.categories.map(val => allSubs.find(s => s.value === val)?.name).filter(Boolean);
    }, [watchlist.categories]);
    
    const navButtons = [
        { name: "View Announcements", path: `${RoutesPath.MARKET_FEED}`},
        { name: "View Financial Results", path: `${RoutesPath.MARKET_FEED}?tab=financial-results`},
        { name: "View Concalls", path: `${RoutesPath.MARKET_FEED}?tab=concall-transcripts`},
        { name: "View Investor Presentations", path: `${RoutesPath.MARKET_FEED}?tab=investor-presentations`},
        { name: "View Large Deals", path: `${RoutesPath.MARKET_FEED}?tab=large-deals`},
    ];

    const handleNavClick = (path: string) => {
        const separator = path.includes('?') ? '&' : '?';
        navigate(`${path}${separator}watchlist=${watchlist.id}`);
    };

    return (
        <div className="p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-4">
                    <h1 className="text-2xl font-bold text-gray-800">{watchlist.name}</h1>
                    <button onClick={onEdit} className="p-1.5 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors">
                        <IconEdit className="w-5 h-5"/>
                    </button>
                </div>
            </div>
            <div className="flex flex-wrap gap-2 mb-6">
                {navButtons.map(b => <Button key={b.name} variant="primary" size="sm" onClick={() => handleNavClick(b.path)}>{b.name}</Button>)}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-2">Tracked Companies ({trackedCompanies.length})</h3>
                    <div className="max-h-28 overflow-y-auto space-y-1 text-sm text-gray-600">
                        {trackedCompanies.map(c => <p key={c.id}>{c.company_name}</p>)}
                    </div>
                </div>
                <div className="border rounded-lg p-4">
                     <h3 className="font-semibold mb-2">Tracked Categories ({trackedCategories.length})</h3>
                    <div className="max-h-28 overflow-y-auto space-y-1 text-sm text-gray-600">
                        {trackedCategories.map(c => <p key={c}>{c}</p>)}
                    </div>
                </div>
            </div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Latest Activity</h2>
            <div className="flex-grow overflow-y-auto">
                <LatestActivityFeed watchlist={watchlist} onItemClick={onItemClick} />
            </div>
            {!watchlist.is_smart_alerts && (
                <div className="mt-6 pt-4 border-t">
                    <Button variant="danger" size="sm" onClick={onDelete} leftIcon={<IconTrash className="w-4 h-4"/>}>Delete Watchlist</Button>
                </div>
            )}
        </div>
    );
};

interface RightPaneEditModeProps {
    watchlist: WatchlistType;
    setWatchlist: (wl: WatchlistType) => void;
    onSave: () => void;
    onCancel: () => void;
    nameInputRef: React.RefObject<HTMLInputElement>;
    onOpenImportModal: (type: 'csv' | 'paste') => void;
    initialTab: EditTab;
}

const RightPaneEditMode: React.FC<RightPaneEditModeProps> = ({ watchlist, setWatchlist, onSave, onCancel, nameInputRef, onOpenImportModal, initialTab }) => {
    const [activeTab, setActiveTab] = useState<EditTab>(initialTab);

    useEffect(() => {
        setActiveTab(initialTab);
    }, [initialTab, watchlist.id]);

    const handleAlertPreferenceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setWatchlist({ ...watchlist, alert_preference: e.target.value as AlertPreference });
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex-shrink-0 p-6 border-b border-gray-200">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">{watchlist.id === 0 ? 'Create New Watchlist' : 'Edit Watchlist'}</h1>
                <nav className="-mb-[1px] flex space-x-8">
                    {(['Settings', 'Companies', 'Categories'] as EditTab[]).map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            className={`whitespace-nowrap pb-3 px-1 border-b-2 font-medium text-sm flex items-center space-x-1.5 focus:outline-none ${activeTab === tab ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            {tab === 'Settings' && <IconSettings className="w-4 h-4 text-gray-500" />}
                            {tab === 'Companies' && <IconUsers className="w-4 h-4 text-gray-500" />}
                            {tab === 'Categories' && <IconListDetails className="w-4 h-4 text-gray-500" />}
                            <span>{tab}</span>
                        </button>
                    ))}
                </nav>
            </div>
            <div className="flex-grow min-h-0">
                {activeTab === 'Settings' && (
                    <div className="p-6 h-full overflow-y-auto">
                        <div className="space-y-8 max-w-lg">
                            <div>
                                <div className="flex items-center space-x-2 mb-1">
                                    <label htmlFor="watchlist-name-edit" className="block text-sm font-medium text-gray-700">Watchlist Name</label>
                                    <div className="relative group z-50">
                                        <IconInfoCircle className="w-4 h-4 text-gray-400 cursor-help" />
                                        <div className="absolute top-full left-0 mt-2 w-80 bg-gray-800 text-white text-xs rounded-lg p-3 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-[99]">
                                            <div className="absolute bottom-full left-1 w-0 h-0 border-x-4 border-x-transparent border-b-4 border-b-gray-800"></div>
                                            <p className="mb-2">Give your watchlists meaningful names that tell you exactly what's inside at a glance. Skip generic labels like "Watchlist 1" — future you will thank you.</p>
                                            <p className="font-semibold mb-1">Examples:</p>
                                            <ul className="list-disc list-inside space-y-1 text-gray-300">
                                                <li><strong>By Strategy:</strong> "Core Holdings" or "Satellite Bets"</li>
                                                <li><strong>By Style:</strong> "Momentum Plays" or "Value Opportunities" or "GARP"</li>
                                                <li><strong>By Sector:</strong> "Defense & Aerospace" or "Clean Energy"</li>
                                                <li><strong>By Theme:</strong> "Dividend Aristocrats" or "Growth Stocks"</li>
                                            </ul>
                                            <p className="mt-2"><strong className="text-yellow-300">Pro tip:</strong> Include timeframes for tactical lists like "Q4 2024 Momentum"</p>
                                        </div>
                                    </div>
                                </div>
                                <input 
                                    ref={nameInputRef} 
                                    type="text" 
                                    id="watchlist-name-edit" 
                                    value={watchlist.name} 
                                    onChange={e => setWatchlist({...watchlist, name: e.target.value})} 
                                    className="w-full text-lg p-2 border border-gray-300 rounded-md focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
                                    disabled={watchlist.is_smart_alerts}
                                />
                            </div>
                            <div>
                                <h3 className="text-md font-semibold text-gray-800">Alert Preferences</h3>
                                <p className="text-sm text-gray-500 mb-3">Choose how you want to be notified for this watchlist.</p>
                                <fieldset className="space-y-2" disabled={watchlist.is_smart_alerts}>
                                    {(['instant', 'daily', 'none'] as AlertPreference[]).map(pref => (
                                        <label key={pref} className={`flex items-center p-3 border rounded-md has-[:checked]:bg-blue-50 has-[:checked]:border-blue-300 ${watchlist.is_smart_alerts ? 'cursor-not-allowed opacity-70' : ''}`}>
                                            <input
                                                type="radio"
                                                name={`alert-pref-${watchlist.id}`}
                                                value={pref}
                                                checked={watchlist.alert_preference === pref}
                                                onChange={handleAlertPreferenceChange}
                                                className="h-4 w-4 text-blue-600 focus:ring-0 focus:ring-offset-0"
                                            />
                                            <span className="ml-3 text-sm">
                                                <span className="font-medium text-gray-900 block capitalize">{pref === 'instant' ? 'Instant Alerts' : pref === 'daily' ? 'End of Day Summary' : 'No Alerts'}</span>
                                                <span className="text-gray-500">{pref === 'instant' ? 'Via WhatsApp' : pref === 'daily' ? 'Via Email' : 'You will not receive any notifications.'}</span>
                                            </span>
                                        </label>
                                    ))}
                                </fieldset>
                                 {watchlist.is_smart_alerts && <p className="text-xs text-gray-500 mt-2">Alert settings for Smart Alerts are fixed to 'instant' to ensure timely delivery.</p>}
                            </div>
                        </div>
                    </div>
                )}
                {activeTab === 'Companies' && 
                    <div className="p-6 h-full">
                        <EditCompaniesTab watchlist={watchlist} setWatchlist={setWatchlist} onOpenImportModal={onOpenImportModal}/>
                    </div>
                }
                {activeTab === 'Categories' && 
                    <div className="p-6 h-full overflow-y-auto">
                        <EditCategoriesTab watchlist={watchlist} setWatchlist={setWatchlist}/>
                    </div>
                }
            </div>
            <div className="flex-shrink-0 p-4 bg-gray-50 border-t sticky bottom-0 flex justify-end space-x-3">
                <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                <Button variant="primary" onClick={onSave}>Save Changes</Button>
            </div>
        </div>
    );
};

const ImportCompaniesModal: React.FC<{
    isOpen: boolean;
    type: 'csv' | 'paste' | null;
    onClose: () => void;
    onAddCompanies: (companyIds: number[]) => void;
}> = ({ isOpen, type, onClose, onAddCompanies }) => {
    const [pastedText, setPastedText] = useState('');
    
    if (!isOpen) return null;

    const handleAdd = () => {
        // Mock logic: add a couple of fixed companies for demonstration
        console.log("Adding companies. Pasted text:", pastedText);
        onAddCompanies([4, 5]); // Adds Infosys and ICICI Bank
    };
    
    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-semibold text-gray-800">
                        {type === 'csv' ? 'Import Companies from CSV' : 'Paste Company Codes'}
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><IconX className="w-5 h-5" /></button>
                </div>
                <div className="p-6">
                    {type === 'csv' ? (
                        <div className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-10">
                            <IconUpload className="w-12 h-12 text-gray-400 mb-4"/>
                            <p className="text-gray-600 mb-2">Drag & drop your CSV file here</p>
                            <p className="text-xs text-gray-500 mb-4 text-center">The file should contain a single column with the header "CODE".<br/>Each row should have one company identifier (ISIN, NSE, or BSE code).</p>
                            <Button variant="secondary" className="mb-3">
                                <label htmlFor="csv-upload" className="cursor-pointer">
                                    Browse Files
                                    <input type="file" id="csv-upload" className="sr-only" accept=".csv" />
                                </label>
                            </Button>
                            <a 
                                href="data:text/csv;charset=utf-8,CODE" 
                                download="watchlist_template.csv" 
                                className="text-xs text-blue-600 hover:underline"
                            >
                                Download Template
                            </a>
                        </div>
                    ) : (
                        <div>
                            <label htmlFor="paste-codes" className="block text-sm font-medium text-gray-700 mb-1">Paste ISIN, NSE, or BSE codes</label>
                            <p className="text-xs text-gray-500 mb-2">Separate codes with commas, spaces, or new lines.</p>
                            <textarea
                                id="paste-codes"
                                rows={8}
                                value={pastedText}
                                onChange={e => setPastedText(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none"
                                placeholder="e.g. INFY, 500325, INE467B01029..."
                            />
                        </div>
                    )}
                </div>
                <div className="p-4 bg-gray-50 flex justify-end space-x-3">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleAdd}>Add Companies</Button>
                </div>
            </div>
        </div>
    );
};

export default WatchlistPage;