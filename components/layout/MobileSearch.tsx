import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { RoutesPath } from '../../constants';
import { 
    IconSearch, IconBuilding, IconUsers, IconListDetails 
} from '../../constants';
import { mockCompanies, mockInvestors } from '../../services/mockData';
import { FilterCategoriesData } from '../../constants';

interface Suggestion {
  type: 'company' | 'investor' | 'category' | 'search' | 'header';
  label: string;
  path?: string;
  isNavigable: boolean;
  id: string;
}

const renderSuggestionIcon = (type: Suggestion['type']) => {
    switch (type) {
        case 'company': return <IconBuilding className="h-5 w-5 text-gray-400" />;
        case 'investor': return <IconUsers className="h-5 w-5 text-gray-400" />;
        case 'category': return <IconListDetails className="h-5 w-5 text-gray-400" />;
        case 'search': return <IconSearch className="h-5 w-5 text-gray-400" />;
        default: return null;
    }
};

interface MobileSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileSearch: React.FC<MobileSearchProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            onClose();
        }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setSearchTerm('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (searchTerm.trim().length > 1) {
        const newSuggestions: Suggestion[] = [];
        const lowerCaseQuery = searchTerm.toLowerCase();

        const matchingCompanies = mockCompanies.filter(c => c.company_name.toLowerCase().includes(lowerCaseQuery)).slice(0, 3);
        if (matchingCompanies.length > 0) {
            newSuggestions.push({ id: 'header_companies', type: 'header', label: 'Companies', isNavigable: false });
            matchingCompanies.forEach(c => newSuggestions.push({ id: `company_${c.id}`, type: 'company', label: c.company_name, path: `${RoutesPath.COMPANY_PAGE_BASE}/${c.id}`, isNavigable: true }));
        }

        const matchingInvestors = mockInvestors.filter(i => i.primary_name.toLowerCase().includes(lowerCaseQuery)).slice(0, 3);
        if (matchingInvestors.length > 0) {
            newSuggestions.push({ id: 'header_investors', type: 'header', label: 'Investors', isNavigable: false });
            matchingInvestors.forEach(i => newSuggestions.push({ id: `investor_${i.id}`, type: 'investor', label: i.primary_name, path: `${RoutesPath.INVESTOR_PROFILE_BASE}/${i.id}`, isNavigable: true }));
        }

        const matchingCategories = FilterCategoriesData.flatMap(cat => cat.subCategories).filter(sub => sub.name.toLowerCase().includes(lowerCaseQuery)).slice(0, 2);
        if (matchingCategories.length > 0) {
            newSuggestions.push({ id: 'header_categories', type: 'header', label: 'Categories', isNavigable: false });
            matchingCategories.forEach(cat => newSuggestions.push({ id: `category_${cat.value}`, type: 'category', label: cat.name, path: `${RoutesPath.CATEGORY_PAGE_BASE}/${cat.value}`, isNavigable: true }));
        }
        
        newSuggestions.push({ id: 'search_all', type: 'search', label: `Search all filings for "${searchTerm}"`, path: `${RoutesPath.SEARCH}?q=${encodeURIComponent(searchTerm)}`, isNavigable: true });

        setSuggestions(newSuggestions);
        setHighlightedIndex(-1);
    } else {
        setSuggestions([]);
    }
  }, [searchTerm]);

  const handleSuggestionClick = (suggestion: Suggestion) => {
    if (suggestion.isNavigable && suggestion.path) {
      navigate(suggestion.path);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      const navigableSuggestions = suggestions.map((s, i) => ({ ...s, originalIndex: i }))
                                           .filter(s => s.isNavigable);
      if (navigableSuggestions.length === 0) return;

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
          e.preventDefault();
          if (highlightedIndex !== -1) {
              handleSuggestionClick(suggestions[highlightedIndex]);
          } else {
              navigate(`${RoutesPath.SEARCH}?q=${encodeURIComponent(searchTerm.trim())}`);
              onClose();
          }
      }
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`${RoutesPath.SEARCH}?q=${encodeURIComponent(searchTerm.trim())}`);
      onClose();
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-start justify-center pt-[10vh] transition-opacity duration-300 ease-in-out lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
         role="dialog"
         aria-modal="true"
         aria-hidden={!isOpen}
         aria-labelledby="search-modal-title"
    >
        <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose}></div>
        <div className={`relative bg-white w-[calc(100%-2rem)] max-w-md rounded-lg shadow-2xl transition-all duration-300 ease-in-out ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
        >
            <form onSubmit={handleSearchSubmit}>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <IconSearch className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        ref={inputRef}
                        id="search-modal-title"
                        type="search"
                        autoComplete="off"
                        className="block w-full pl-10 pr-4 py-3 border-0 rounded-t-lg leading-5 bg-transparent placeholder-gray-500 focus:outline-none focus:ring-0 text-base"
                        placeholder="Search companies, investors..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>
            </form>
            {suggestions.length > 0 && (
                <div className="border-t border-gray-100 max-h-[60vh] overflow-y-auto">
                    <ul role="listbox">
                        {suggestions.map((s, index) => {
                            if (s.type === 'header') {
                                return (
                                <li key={s.id} className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider" aria-hidden="true">
                                    {s.label}
                                </li>
                                );
                            }
                            return (
                                <li
                                key={s.id}
                                role="option"
                                aria-selected={highlightedIndex === index}
                                className={`px-4 py-3 cursor-pointer flex items-center space-x-3 ${highlightedIndex === index ? 'bg-blue-100 text-blue-700' : 'text-gray-800'}`}
                                onClick={() => handleSuggestionClick(s)}
                                onMouseEnter={() => setHighlightedIndex(index)}
                                >
                                {renderSuggestionIcon(s.type)}
                                <span className="flex-1 text-base truncate">{s.label}</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
            {searchTerm.length > 1 && suggestions.length === 0 && (
                <div className="text-center py-10 text-gray-500">
                    <p>No results found for "{searchTerm}".</p>
                </div>
            )}
             {searchTerm.trim().length <= 1 && (
                <div className="text-center p-8 text-gray-500 text-sm">
                    <p>Find companies, investors, or search all filings.</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default MobileSearch;