import React from 'react';
import { Link } from 'react-router-dom';
import { FinancialResult, SavedItem } from '../../types';
import { RoutesPath, IconChevronUp, IconChevronDown, IconSelector } from '../../constants';

type SortConfig = { key: string | string[]; direction: 'ascending' | 'descending' } | null;

// --- Helper Functions ---
const formatDateTimestamp = (isoDateString?: string) => {
    if (!isoDateString) return { date: 'N/A', time: '' };
    try {
        const dateObj = new Date(isoDateString);
        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");

        const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' };
        const date = dateObj.toLocaleDateString('en-GB', dateOptions); 

        const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: false };
        const time = dateObj.toLocaleTimeString('en-GB', timeOptions) + ' IST'; 
        
        return { date, time };
    } catch (e) {
        const [datePart] = isoDateString.split('T');
        return { date: datePart, time: 'N/A' };
    }
};

const formatGrowth = (growthPercent: number | null) => {
    if (growthPercent === null) {
        return <span className="text-gray-400 font-normal">N/A</span>;
    }
    const color = growthPercent >= 0 ? 'text-green-700' : 'text-red-700';
    const sign = growthPercent >= 0 ? '▲' : '▼';
    return <span className={`${color} font-medium`}>{sign} {Math.abs(growthPercent).toFixed(2)}%</span>;
};

const formatNumber = (value?: number) => {
    if (value === undefined || value === null) return 'N/A';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
};

// --- Sub-Components ---
const SortableHeaderCell: React.FC<{
    title: string;
    sortKey: string | string[];
    sortConfig: SortConfig;
    requestSort: (key: string | string[]) => void;
    className?: string;
    align?: 'left' | 'right' | 'center';
    colSpan?: number;
    rowSpan?: number;
}> = ({ title, sortKey, sortConfig, requestSort, className = '', align = 'left', ...props }) => {
    const isSorted = JSON.stringify(sortConfig?.key) === JSON.stringify(sortKey);
    const direction = isSorted ? sortConfig.direction : undefined;
    const textAlignClass = `text-${align}`;

    return (
        <th scope="col" className={`align-bottom px-2 py-3 ${className}`} {...props}>
            <button
                onClick={() => requestSort(sortKey)}
                className="flex items-center space-x-1 text-xs font-medium text-gray-500 uppercase tracking-wider group w-full"
            >
                <span className={`${textAlignClass} flex-1 whitespace-nowrap`}>{title}</span>
                {direction === 'ascending' ? (
                    <IconChevronUp className="w-4 h-4 text-blue-600" />
                ) : direction === 'descending' ? (
                    <IconChevronDown className="w-4 h-4 text-blue-600" />
                ) : (
                    <IconSelector className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                )}
            </button>
        </th>
    );
};

// --- Main Table Component ---
interface FinancialResultsTableProps {
    items: (FinancialResult & { savedItem?: SavedItem, sales_yoy: number | null, pat_yoy: number | null, priceChangeSinceSaved?: React.ReactNode })[];
    sortConfig: SortConfig;
    requestSort: (key: string | string[]) => void;
    onRowClick: (item: FinancialResult & { savedItem?: SavedItem }) => void;
    renderActions: (item: FinancialResult, savedItem?: SavedItem) => React.ReactNode;
    showCompanyColumn?: boolean;
    showPriceChangeColumn?: boolean;
}

const FinancialResultsTable: React.FC<FinancialResultsTableProps> = ({ items, sortConfig, requestSort, onRowClick, renderActions, showCompanyColumn = true, showPriceChangeColumn = false }) => {
    const colSpan = (showCompanyColumn ? 1 : 0) + 11 + (showPriceChangeColumn ? 1 : 0);

    return (
        <div>
            <table className="min-w-full border-t border-b table-fixed">
                <thead className="bg-gray-50">
                    <tr>
                        {showCompanyColumn && <th scope="col" rowSpan={2} className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider align-bottom border-b border-gray-300 w-[15%]">Company</th>}
                        <SortableHeaderCell title="MCap (CR)" sortKey={['company', 'market_cap_cr']} sortConfig={sortConfig} requestSort={requestSort} align="right" className="border-b border-gray-300 w-[8%]" rowSpan={2} />
                        <th scope="col" rowSpan={2} className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider align-bottom border-b border-gray-300 w-[7%]">Period</th>
                        <th scope="colgroup" colSpan={4} className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-300">Revenue (Cr)</th>
                        <th scope="colgroup" colSpan={4} className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-300 border-l border-gray-300">PAT (Cr)</th>
                        <th scope="col" rowSpan={2} className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider align-bottom border-b border-gray-300 w-[7%]">Date</th>
                        {showPriceChangeColumn && <th scope="col" rowSpan={2} className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider align-bottom border-b border-gray-300 w-[8%]">% Change Since Saved</th>}
                        <th scope="col" rowSpan={2} className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider align-bottom border-b border-gray-300 w-[7%]">Actions</th>
                    </tr>
                    <tr>
                        <SortableHeaderCell title="YOY%" sortKey="sales_yoy" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%]" />
                        <SortableHeaderCell title="Current Q" sortKey="sales_current" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%]" />
                        <SortableHeaderCell title="Prev. Q" sortKey="sales_previous_quarter" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%]" />
                        <SortableHeaderCell title="Same Q LY" sortKey="sales_previous_year_period" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%]" />

                        <SortableHeaderCell title="YOY%" sortKey="pat_yoy" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%] border-l border-gray-300" />
                        <SortableHeaderCell title="Current Q" sortKey="pat_current" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%]" />
                        <SortableHeaderCell title="Prev. Q" sortKey="pat_previous_quarter" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%]" />
                        <SortableHeaderCell title="Same Q LY" sortKey="pat_previous_year_period" sortConfig={sortConfig} requestSort={requestSort} align="right" className="bg-gray-50 border-t border-b border-gray-300 w-[7%]" />
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {items.length === 0 ? (
                        <tr>
                            <td colSpan={colSpan} className="text-center py-10 text-gray-500">
                                No financial results match your current filters.
                            </td>
                        </tr>
                    ) : (
                        items.map((fr) => {
                            const { date, time } = formatDateTimestamp(fr.announcement.published_at);
                            return (
                            <tr key={fr.id} className="even:bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer" onClick={() => onRowClick(fr)}>
                                {showCompanyColumn &&
                                    <td className="px-2 py-4 whitespace-normal break-words align-top">
                                        <Link to={`${RoutesPath.COMPANY_PAGE_BASE}/${fr.company.id}`} onClick={e => e.stopPropagation()} className="text-sm font-medium text-gray-900 hover:underline">{fr.company.company_name}</Link>
                                        <div className="text-xs text-gray-500">{fr.company.nse_code || fr.company.bse_code}</div>
                                    </td>
                                }
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-600 text-right align-top">{fr.company.market_cap_cr?.toLocaleString('en-IN')}</td>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-700 align-top">{fr.period}</td>
                                
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-right align-top">{formatGrowth(fr.sales_yoy)}</td>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold text-right align-top">{formatNumber(fr.sales_current)}</td>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-600 text-right align-top">{formatNumber(fr.sales_previous_quarter)}</td>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-600 text-right align-top">{formatNumber(fr.sales_previous_year_period)}</td>
                                
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-right align-top border-l border-gray-300">{formatGrowth(fr.pat_yoy)}</td>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-800 font-semibold text-right align-top">{formatNumber(fr.pat_current)}</td>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-600 text-right align-top">{formatNumber(fr.pat_previous_quarter)}</td>
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-600 text-right align-top">{formatNumber(fr.pat_previous_year_period)}</td>
                                
                                <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500 align-top"><div>{date}</div><div className="text-xs">{time}</div></td>
                                {showPriceChangeColumn && (
                                    <td className="px-2 py-4 whitespace-nowrap text-sm text-right align-top">{fr.priceChangeSinceSaved}</td>
                                )}
                                <td className="px-2 py-4 whitespace-nowrap text-center align-top" onClick={(e) => e.stopPropagation()}>
                                    {renderActions(fr, fr.savedItem)}
                                </td>
                            </tr>
                        )})
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default FinancialResultsTable;