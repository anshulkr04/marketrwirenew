import React from 'react';
import { FinancialResult } from '../../types';
import { Link } from 'react-router-dom';
import { RoutesPath, IconBookmark, IconBookmarkFilled, IconShare, IconDownload, IconChevronRight, IconEdit, IconTrash } from '../../constants';

// Helper functions
const formatGrowth = (growthPercent: number | null) => {
    if (growthPercent === null) {
        // Maintain height consistency with the pill
        return <div className="inline-block px-1.5 py-0.5"><span className="text-gray-500 text-xs">N/A</span></div>;
    }

    const roundedGrowth = Math.round(Math.abs(growthPercent));

    if (roundedGrowth >= 10000) { // more than 4 digits (e.g., 10000%)
        return <div className="inline-block px-1.5 py-0.5"><span className="text-gray-500 text-xs">-</span></div>;
    }

    const isPositive = growthPercent >= 0;
    
    const containerClasses = isPositive 
        ? 'bg-green-50' 
        : 'bg-red-50';
        
    const contentClasses = isPositive
        ? 'text-green-600'
        : 'text-red-600';

    const sign = isPositive ? '▲' : '▼';
    
    return (
        <div className={`inline-flex items-center px-1.5 py-0.5 rounded-md ${containerClasses}`}>
            <span className={`font-semibold ${contentClasses}`}>{sign}</span>
            <span className={`font-bold text-xs ml-1 ${contentClasses}`}>{roundedGrowth}%</span>
        </div>
    );
};

const formatNumber = (value: number | undefined | null) => {
    if (value === undefined || value === null) return 'N/A';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
};

const formatDateTimeForDisplay = (isoDateString?: string) => {
    if (!isoDateString) return { date: 'N/A', time: '' };
    try {
        const dateObj = new Date(isoDateString);
        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");
        const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
        const date = dateObj.toLocaleDateString('en-GB', dateOptions);
        const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false };
        const time = dateObj.toLocaleTimeString('en-GB', timeOptions);
        return { date, time };
    } catch (e) {
        const [datePart] = isoDateString.split('T');
        return { date: datePart, time: 'N/A' };
    }
};

const getDynamicHeaders = (period: string) => {
    const match = period.match(/Q(\d)FY(\d{2})/);
    if (!match) {
        return { current: 'Current Qtr', previous: 'Prev. Qtr', sameLY: 'Same Qtr LY' };
    }

    const quarter = parseInt(match[1], 10);
    const fy = parseInt(match[2], 10);
    
    // Financial year starts in April. FY26 is 2025-2026.
    const year = 2000 + fy - 1;

    let currentDate: Date;
    switch (quarter) {
        case 1: currentDate = new Date(year, 5, 1); break; // June
        case 2: currentDate = new Date(year, 8, 1); break; // September
        case 3: currentDate = new Date(year, 11, 1); break; // December
        case 4: currentDate = new Date(year + 1, 2, 1); break; // March
        default: currentDate = new Date();
    }
    
    const previousDate = new Date(currentDate);
    previousDate.setMonth(previousDate.getMonth() - 3);

    const sameLYDate = new Date(currentDate);
    sameLYDate.setFullYear(sameLYDate.getFullYear() - 1);
    
    const options: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' };

    return {
        current: currentDate.toLocaleDateString('en-GB', options),
        previous: previousDate.toLocaleDateString('en-GB', options),
        sameLY: sameLYDate.toLocaleDateString('en-GB', options),
    };
};


interface FinancialResultCardProps {
  result: FinancialResult & { sales_yoy: number | null, pat_yoy: number | null };
  onSaveToggle?: (item: FinancialResult) => void;
  onShare: (item: FinancialResult) => void;
  onDownload: (item: FinancialResult) => void;
  onClick: (item: FinancialResult) => void;
  onEditNote?: (item: FinancialResult) => void;
  onUnsave?: (item: FinancialResult) => void;
  priceChangeSinceSaved?: React.ReactNode;
  isSavedPage?: boolean;
}

const FinancialResultCard: React.FC<FinancialResultCardProps> = ({ result, onSaveToggle, onShare, onDownload, onClick, onEditNote, onUnsave, priceChangeSinceSaved, isSavedPage = false }) => {
    const { company, period, announcement, isSaved, sales_yoy, pat_yoy, sales_current, sales_previous_year_period, pat_current, pat_previous_year_period, sales_previous_quarter, pat_previous_quarter } = result;
    const { date, time } = formatDateTimeForDisplay(announcement.published_at);
    const headers = getDynamicHeaders(period);

    const handleActionClick = (e: React.MouseEvent, action: (item: FinancialResult) => void) => {
        e.stopPropagation();
        action(result);
    };

    return (
        <div onClick={() => onClick(result)} className="bg-white p-4 cursor-pointer rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center mb-3">
                <div className="flex-1 min-w-0">
                    <Link
                        to={`${RoutesPath.COMPANY_PAGE_BASE}/${company.id}`}
                        onClick={e => e.stopPropagation()}
                        className="font-bold text-sm text-gray-800 hover:underline inline-block truncate max-w-full"
                        title={company.company_name}
                    >
                        {company.company_name}
                    </Link>
                    <div className="flex items-center text-xs text-gray-500 mt-0.5 flex-wrap">
                        {company.market_cap_cr != null && (
                            <span>MCap: ₹{formatNumber(company.market_cap_cr)} Cr</span>
                        )}
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                    <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-md flex-shrink-0">{period}</span>
                    <IconChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                </div>
            </div>
            
            <div className="my-4">
                <table className="w-full text-xs text-left">
                    <thead>
                        <tr>
                            <th className="py-1 font-medium text-gray-500 w-[25%]">Metric</th>
                            <th className="py-1 font-medium text-gray-500 text-right w-[15%] whitespace-nowrap">YoY %</th>
                            <th className="py-1 font-medium text-gray-500 text-right w-[20%]">{headers.current}</th>
                            <th className="py-1 font-medium text-gray-500 text-right w-[20%]">{headers.previous}</th>
                            <th className="py-1 font-medium text-gray-500 text-right w-[20%]">{headers.sameLY}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="py-1.5 font-medium text-gray-700">Revenue (Cr)</td>
                            <td className="py-1.5 text-right whitespace-nowrap">{formatGrowth(sales_yoy)}</td>
                            <td className="py-1.5 text-right font-semibold text-gray-800">{formatNumber(sales_current)}</td>
                            <td className="py-1.5 text-right text-gray-600">{formatNumber(sales_previous_quarter)}</td>
                            <td className="py-1.5 text-right text-gray-600">{formatNumber(sales_previous_year_period)}</td>
                        </tr>
                        <tr>
                            <td className="py-1.5 font-medium text-gray-700">PAT (Cr)</td>
                            <td className="py-1.5 text-right whitespace-nowrap">{formatGrowth(pat_yoy)}</td>
                            <td className="py-1.5 text-right font-semibold text-gray-800">{formatNumber(pat_current)}</td>
                            <td className="py-1.5 text-right text-gray-600">{formatNumber(pat_previous_quarter)}</td>
                            <td className="py-1.5 text-right text-gray-600">{formatNumber(pat_previous_year_period)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <p className="text-xs text-gray-500">{date}, {time}</p>
                    {priceChangeSinceSaved && <p className="text-xs font-medium">{priceChangeSinceSaved}</p>}
                </div>
                <div className="flex items-center space-x-1 -mr-2">
                    {isSavedPage ? (
                        <>
                            <button onClick={(e) => handleActionClick(e, onShare)} title="Share" className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100">
                                <IconShare className="w-4 h-4" />
                            </button>
                            <button onClick={(e) => handleActionClick(e, onDownload)} title="Download PDF" className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100">
                                <IconDownload className="w-4 h-4" />
                            </button>
                            <button onClick={(e) => handleActionClick(e, onEditNote!)} title="View/Edit Note or Unsave" className="p-1.5 rounded-full text-blue-600 hover:bg-gray-100">
                                <IconBookmarkFilled className="w-4 h-4" />
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={(e) => handleActionClick(e, onShare)} title="Share" className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100">
                                <IconShare className="w-4 h-4" />
                            </button>
                            <button onClick={(e) => handleActionClick(e, onSaveToggle!)} title={isSaved ? "Unsave item" : "Save item"} className={`p-1.5 rounded-full ${isSaved ? 'text-blue-600' : 'text-gray-500'} hover:bg-gray-100`}>
                                {isSaved ? <IconBookmarkFilled className="w-4 h-4" /> : <IconBookmark className="w-4 h-4" />}
                            </button>
                            <button onClick={(e) => handleActionClick(e, onDownload)} title="Download PDF" className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100">
                                <IconDownload className="w-4 h-4" />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default React.memo(FinancialResultCard);