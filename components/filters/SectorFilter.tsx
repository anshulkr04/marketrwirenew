
import React from 'react';
import FilterSection from './FilterSection';
import { useAppContext } from '../../contexts/AppContext';
import { FilterCategory } from '../../types';

const SectorFilter: React.FC = () => {
  const { 
    sectorFilters, 
    setSubSectorChecked
  } = useAppContext();

  const handleSubCategoryCheck = (superCategoryName: string, subCategoryName: string, checked: boolean) => {
    setSubSectorChecked(superCategoryName, subCategoryName, checked);
  };

  return (
    <FilterSection title="Sector">
      {sectorFilters.map((superCategory: FilterCategory) => (
        <div key={superCategory.name} className="pt-2 pb-1 border-b border-gray-100 last:border-b-0">
          <div className="mb-1"> 
            <h5 className="text-sm font-semibold text-gray-800"> 
              {superCategory.name}
            </h5>
          </div>
          
          <div className="pl-2 mt-1 space-y-1"> 
            {superCategory.subCategories.map((subCategory) => (
              <label 
                key={subCategory.name} 
                className={`flex items-center justify-between text-xs text-gray-600 p-1.5 rounded-md hover:bg-gray-50 cursor-pointer`}
              >
                <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      className="form-checkbox h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-0 focus:ring-offset-0"
                      checked={subCategory.checked || false}
                      onChange={(e) => handleSubCategoryCheck(superCategory.name, subCategory.name, e.target.checked)}
                      aria-label={`${subCategory.name}`}
                    />
                    <span className="truncate">{subCategory.name}</span>
                </div>
                {subCategory.count > 0 && (
                    <span className="text-xs font-medium bg-gray-200 text-gray-700 rounded-full h-5 flex items-center justify-center px-2 min-w-[20px]">
                        {subCategory.count}
                    </span>
                )}
              </label>
            ))}
          </div>
        </div>
      ))}
    </FilterSection>
  );
};

export default SectorFilter;
