
import React, { useState, useEffect, useRef } from 'react';
import FilterSection from './FilterSection';
import { useAppContext } from '../../contexts/AppContext';
import { Company } from '../../types';
import { IconSearch } from '../../constants';

const CompanySearchFilter: React.FC = () => {
  const { companies: allCompanies, selectedCompanyFilters, setSelectedCompanyFilters } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<Company[]>([]);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchTerm.trim().length > 1) {
        const lowerCaseQuery = searchTerm.toLowerCase();
        const selectedIds = new Set(selectedCompanyFilters.map(c => c.id));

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
  }, [searchTerm, allCompanies, selectedCompanyFilters]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
            setIsSuggestionsOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addCompanyFilter = (company: Company) => {
    setSelectedCompanyFilters(prev => {
        if (prev.find(c => c.id === company.id)) {
            return prev; // Already selected
        }
        return [...prev, company];
    });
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
      if (highlightedIndex !== -1) {
        e.preventDefault();
        addCompanyFilter(suggestions[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsSuggestionsOpen(false);
    }
  };


  return (
    <FilterSection title="Company">
      <div className="relative" ref={searchContainerRef}>
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <IconSearch className="h-4 w-4 text-gray-400" />
        </div>
        <input
          type="search"
          placeholder="Filter by company..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (suggestions.length > 0) setIsSuggestionsOpen(true); }}
          className="block w-full text-sm pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {isSuggestionsOpen && suggestions.length > 0 && (
            <div className="absolute mt-1 w-full bg-white rounded-md shadow-lg border border-gray-200 z-40 max-h-60 overflow-y-auto">
                <ul role="listbox">
                    {suggestions.map((company, index) => (
                        <li key={company.id}
                            role="option"
                            aria-selected={highlightedIndex === index}
                            className={`px-3 py-2 text-sm cursor-pointer ${highlightedIndex === index ? 'bg-blue-100 text-blue-700' : 'text-gray-800 hover:bg-gray-100'}`}
                            onClick={() => addCompanyFilter(company)}
                            onMouseEnter={() => setHighlightedIndex(index)}
                        >
                           {company.company_name} <span className="text-gray-500">({company.nse_code})</span>
                        </li>
                    ))}
                </ul>
            </div>
        )}
      </div>
    </FilterSection>
  );
};

export default CompanySearchFilter;
