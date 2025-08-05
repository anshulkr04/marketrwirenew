import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../contexts/AppContext';
import { RoutesPath } from '../../constants';
import { 
    IconRefresh, IconSearch, IconSettings, IconMenu2, 
    IconBuilding, IconUsers, IconListDetails 
} from '../../constants';
import { mockCompanies, mockInvestors } from '../../services/mockData';
import { FilterCategoriesData } from '../../constants';
import { Company, Investor } from '../../types';

interface Suggestion {
  type: 'company' | 'investor' | 'category' | 'search' | 'header';
  label: string;
  path?: string;
  isNavigable: boolean;
  id: string;
}

const TopBar: React.FC = () => {
  const { currentUser, toggleSidebar } = useAppContext();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchTerm.trim().length > 1) {
        const newSuggestions: Suggestion[] = [];
        const lowerCaseQuery = searchTerm.toLowerCase();

        // 1. Companies
        const matchingCompanies = mockCompanies
            .filter(c => c.company_name.toLowerCase().includes(lowerCaseQuery))
            .slice(0, 3);
        if (matchingCompanies.length > 0) {
            newSuggestions.push({ id: 'header_companies', type: 'header', label: 'Companies', isNavigable: false });
            matchingCompanies.forEach(c => newSuggestions.push({
                id: `company_${c.id}`,
                type: 'company',
                label: c.company_name,
                path: `${RoutesPath.COMPANY_PAGE_BASE}/${c.id}`,
                isNavigable: true,
            }));
        }

        // 2. Investors
        const matchingInvestors = mockInvestors
            .filter(i => i.primary_name.toLowerCase().includes(lowerCaseQuery))
            .slice(0, 3);
        if (matchingInvestors.length > 0) {
            newSuggestions.push({ id: 'header_investors', type: 'header', label: 'Investors', isNavigable: false });
            matchingInvestors.forEach(i => newSuggestions.push({
                id: `investor_${i.id}`,
                type: 'investor',
                label: i.primary_name,
                path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${i.id}`,
                isNavigable: true,
            }));
        }

        // 3. Categories
        const matchingCategories = FilterCategoriesData.flatMap(cat => cat.subCategories)
            .filter(sub => sub.name.toLowerCase().includes(lowerCaseQuery))
            .slice(0, 2);
        if (matchingCategories.length > 0) {
            newSuggestions.push({ id: 'header_categories', type: 'header', label: 'Categories', isNavigable: false });
            matchingCategories.forEach(cat => newSuggestions.push({
                id: `category_${cat.value}`,
                type: 'category',
                label: cat.name,
                path: `${RoutesPath.CATEGORY_PAGE_BASE}/${cat.value}`,
                isNavigable: true,
            }));
        }
        
        // 4. General Search (moved to bottom)
        newSuggestions.push({
            id: 'search_all',
            type: 'search',
            label: `Search all filings for "${searchTerm}"`,
            path: `${RoutesPath.SEARCH}?q=${encodeURIComponent(searchTerm)}`,
            isNavigable: true,
        });

        setSuggestions(newSuggestions);
        setIsSuggestionsOpen(true);
        setHighlightedIndex(-1);
    } else {
        setIsSuggestionsOpen(false);
        setSuggestions([]);
    }
  }, [searchTerm]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
            setIsSuggestionsOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSuggestionClick = (suggestion: Suggestion) => {
    if (suggestion.isNavigable && suggestion.path) {
        navigate(suggestion.path);
        setIsSuggestionsOpen(false);
        setSearchTerm('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      const navigableSuggestions = suggestions.map((s, i) => ({ ...s, originalIndex: i }))
                                             .filter(s => s.isNavigable);
      if (!isSuggestionsOpen || navigableSuggestions.length === 0) return;

      const getNewIndex = (step: number) => {
          if (highlightedIndex === -1) {
              return step === 1 ? navigableSuggestions[0].originalIndex : navigableSuggestions[navigableSuggestions.length - 1].originalIndex;
          }
          const currentNavigableIndex = navigableSuggestions.findIndex(s => s.originalIndex === highlightedIndex);
          const nextNavigableSuggestion = navigableSuggestions[(currentNavigableIndex + step + navigableSuggestions.length) % navigableSuggestions.length];
          return nextNavigableSuggestion.originalIndex;
      };

      if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedIndex(getNewIndex(1));
      } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedIndex(getNewIndex(-1));
      } else if (e.key === 'Enter') {
          if (highlightedIndex !== -1) {
              e.preventDefault();
              handleSuggestionClick(suggestions[highlightedIndex]);
          }
      } else if (e.key === 'Escape') {
          setIsSuggestionsOpen(false);
      }
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`${RoutesPath.SEARCH}?q=${encodeURIComponent(searchTerm.trim())}`);
      setIsSuggestionsOpen(false);
    }
  };

  const renderSuggestionIcon = (type: Suggestion['type']) => {
      switch (type) {
          case 'company': return <IconBuilding className="h-5 w-5 text-gray-400" />;
          case 'investor': return <IconUsers className="h-5 w-5 text-gray-400" />;
          case 'category': return <IconListDetails className="h-5 w-5 text-gray-400" />;
          case 'search': return <IconSearch className="h-5 w-5 text-gray-400" />;
          default: return null;
      }
  };

  return (
    <div className="bg-white shadow-sm h-16 hidden lg:flex items-center justify-between px-6 fixed top-0 left-0 right-0 z-30">
      <div className="flex items-center">
        <button onClick={toggleSidebar} className="p-2 rounded-full hover:bg-gray-200 text-gray-600 mr-2 lg:mr-3" aria-label="Toggle sidebar">
            <IconMenu2 className="h-6 w-6" />
        </button>
      </div>

      <div className="flex-1 max-w-xl mx-4" ref={searchContainerRef}>
        <form onSubmit={handleSearchSubmit}>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <IconSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="search"
              name="search"
              id="search"
              autoComplete="off"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-blue-500 sm:text-sm"
              placeholder="Search companies, investors, announcements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => { if (suggestions.length > 0) setIsSuggestionsOpen(true); }}
            />
            {isSuggestionsOpen && suggestions.length > 0 && (
              <div className="absolute mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 z-40">
                <ul className="py-1" role="listbox" aria-label="Search suggestions">
                  {suggestions.map((s, index) => {
                    if (s.type === 'header') {
                      return (
                        <li key={s.id} className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider" aria-hidden="true">
                          {s.label}
                        </li>
                      );
                    }
                    return (
                      <li
                        key={s.id}
                        role="option"
                        aria-selected={highlightedIndex === index}
                        className={`px-3 py-2 cursor-pointer flex items-center space-x-3 ${highlightedIndex === index ? 'bg-blue-100 text-blue-700' : 'text-gray-800'}`}
                        onClick={() => handleSuggestionClick(s)}
                        onMouseEnter={() => setHighlightedIndex(index)}
                      >
                        {renderSuggestionIcon(s.type)}
                        <span className="flex-1 text-sm truncate">{s.label}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </form>
      </div>

      <div className="flex items-center space-x-4">
        <button className="p-2 rounded-full hover:bg-gray-200 text-gray-600">
          <IconRefresh className="h-5 w-5" />
        </button>
        <button className="p-2 rounded-full hover:bg-gray-200 text-gray-600">
          <IconSettings className="h-5 w-5" />
        </button>
        <div className="relative">
          <button onClick={() => setProfileDropdownOpen(!profileDropdownOpen)} className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-200">
            <span className="text-sm font-medium text-gray-700">{currentUser?.full_name}</span>
            <svg className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </button>
          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
              <a href="#/account-settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Account Settings</a>
              <a href="#/logout" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Logout</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopBar;