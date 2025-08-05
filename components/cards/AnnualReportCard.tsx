import React from 'react';
import { AnnualReport } from '../../types';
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

const parseFinancialYear = (fy: string) => {
    const match = fy.match(/(\d+)$/);
    if (!match) return { current: 'Current Yr', last: 'Last Yr' };

    const yearSuffix = parseInt(match[1], 10);
    const currentYear = yearSuffix < 100 ? 2000 + yearSuffix : yearSuffix;
    const lastYear = currentYear - 1;

    return { current: currentYear.toString(), last: lastYear.toString() };
};

interface AnnualReportCardProps {
  report: AnnualReport & { sales_yoy: number | null, pat_yoy: number | null };
  onSaveToggle?: (item: AnnualReport) => void;
  onShare: (item: AnnualReport) => void;
  onDownload: (item: AnnualReport) => void;
  onClick: (item: AnnualReport) => void;
  onEditNote?: (item: AnnualReport) => void;
  onUnsave?: (item: AnnualReport) => void;
  priceChangeSinceSaved?: React.ReactNode;
  isSavedPage?: boolean;
}

const AnnualReportCard: React.FC<AnnualReportCardProps> = ({ report, onSaveToggle, onShare, onDownload, onClick, onEditNote, onUnsave, priceChangeSinceSaved, isSavedPage = false }) => {
    const { company, financial_year, isSaved, sales_yoy, pat_yoy, sales_current_year, sales_previous_year, pat_current_year, pat_previous_year, date: reportDate } = report;
    const { date, time } = formatDateTimeForDisplay(reportDate);
    const headers = parseFinancialYear(financial_year);

    const handleActionClick = (e: React.MouseEvent, action: (item: AnnualReport) => void) => {
        e.stopPropagation();
        action(report);
    };

    return (
        <div onClick={() => onClick(report)} className="bg-white p-4 cursor-pointer rounded-lg border border-gray-200 shadow-sm">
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
                    <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-md flex-shrink-0">{financial_year}</span>
                    <IconChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                </div>
            </div>
            
            <div className="my-4">
                <table className="w-full text-xs text-left">
                    <thead>
                        <tr>
                            <th className="py-1 font-medium text-gray-500 w-[30%]">Metric</th>
                            <th className="py-1 font-medium text-gray-500 text-right w-[20%] whitespace-nowrap">YoY %</th>
                            <th className="py-1 font-medium text-gray-500 text-right w-[25%]">{headers.current}</th>
                            <th className="py-1 font-medium text-gray-500 text-right w-[25%]">{headers.last}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="py-1.5 font-medium text-gray-700">Revenue (Cr)</td>
                            <td className="py-1.5 text-right whitespace-nowrap">{formatGrowth(sales_yoy)}</td>
                            <td className="py-1.5 text-right font-semibold text-gray-800">{formatNumber(sales_current_year)}</td>
                            <td className="py-1.5 text-right text-gray-600">{formatNumber(sales_previous_year)}</td>
                        </tr>
                        <tr>
                            <td className="py-1.5 font-medium text-gray-700">PAT (Cr)</td>
                            <td className="py-1.5 text-right whitespace-nowrap">{formatGrowth(pat_yoy)}</td>
                            <td className="py-1.5 text-right font-semibold text-gray-800">{formatNumber(pat_current_year)}</td>
                            <td className="py-1.5 text-right text-gray-600">{formatNumber(pat_previous_year)}</td>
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

export default React.memo(AnnualReportCard);