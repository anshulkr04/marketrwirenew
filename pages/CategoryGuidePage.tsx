import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FilterCategoriesData, RoutesPath } from '../constants';
import Button from '../components/ui/Button';

const CategoryGuidePage: React.FC = () => {
    const { categoryValue } = useParams<{ categoryValue: string }>();

    const categoryName = useMemo(() => {
        if (!categoryValue) return 'this category';
        for (const superCat of FilterCategoriesData) {
            const subCat = superCat.subCategories.find(s => s.value === categoryValue);
            if (subCat) return subCat.name;
        }
        return categoryValue.replace(/_/g, ' ');
    }, [categoryValue]);

    return (
        <div className="p-4 sm:p-6 h-full flex flex-col items-center justify-center text-center">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">
                Category Guide: {categoryName}
            </h1>
            <p className="text-gray-600 max-w-2xl text-sm sm:text-base">
                A detailed guide for this category is coming soon. We're working on providing in-depth analysis and checklists to help you understand the impact of these announcements.
            </p>
             <Link to={`${RoutesPath.CATEGORY_PAGE_BASE}/${categoryValue}`} className="mt-8">
                <Button variant="primary">
                    Back to {categoryName} Announcements
                </Button>
            </Link>
        </div>
    );
};

export default CategoryGuidePage;