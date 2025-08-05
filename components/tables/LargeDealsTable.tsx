import React from 'react';
import { Link } from 'react-router-dom';
import { LargeDeal, SavedItem } from '../../types';
import { RoutesPath, IconChevronUp, IconChevronDown, IconSelector } from '../../constants';

type SortConfig = { key: string | string[]; direction: 'ascending' | 'descending' } | null;

// --- Helper Components ---
const SortableHeaderCell: React.FC<{
    title: string;
    sortKey: string | string[];
    sortConfig: SortConfig;
    requestSort: (key: string | string[]) => void;
    className?: string;
    align?: 'left' | 'right' | 'center';
}> = ({ title, sortKey, sortConfig, requestSort, className = '', align = 'left' }) => {
    const isSorted = JSON.stringify(sortConfig?.key) === JSON.stringify(sortKey);
    const direction = isSorted ? sortConfig.direction : undefined;
    const textAlignClass = `text-${align}`;

    return (
        <th scope="col" className={`px-2 py-3 ${className}`}>
            <button onClick={() => requestSort(sortKey)} className="flex items-center space-x-1 text-xs font-medium text-gray-500 uppercase tracking-wider group w-full">
                <span className={`${textAlignClass} flex-1`}>{title}</span>
                {direction === 'ascending' ? <IconChevronUp className="w-4 h-4 text-blue-600" /> : direction === 'descending' ? <IconChevronDown className="w-4 h-4 text-blue-600" /> : <IconSelector className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />}
            </button>
        </th>
    );
};

// --- Main Table Component ---
interface LargeDealsTableProps {
    items: (LargeDeal & { savedItem?: SavedItem, priceChangeSinceSaved?: React.ReactNode })[];
    sortConfig: SortConfig;
    requestSort: (key: string | string[]) => void;
    onRowClick: (item: LargeDeal & { savedItem?: SavedItem }) => void;
    renderActions: (item: LargeDeal, savedItem?: SavedItem) => React.ReactNode;
    showInvestorColumn?: boolean;
    showCompanyColumn?: boolean;
    isInsiderTable?: boolean;
    showPriceChangeColumn?: boolean;
}

const LargeDealsTable: React.FC<LargeDealsTableProps> = ({
    items,
    sortConfig,
    requestSort,
    onRowClick,
    renderActions,
    showInvestorColumn = false,
    showCompanyColumn = true,
    isInsiderTable = false,
    showPriceChangeColumn = false
}) => {
    const getTransactionPillClasses = (transactionType: string) => {
        switch (transactionType) {
            case 'BUY':
                return 'bg-green-100 text-green-800';
            case 'SELL':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        {showInvestorColumn && <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Followed Investor</th>}
                        {showCompanyColumn && <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>}
                        {showCompanyColumn && <SortableHeaderCell title="Market Cap (CR)" sortKey={['company', 'market_cap_cr']} sortConfig={sortConfig} requestSort={requestSort} align="right"/>}
                        {!showCompanyColumn && <SortableHeaderCell title="Market Cap (CR)" sortKey={['company', 'market_cap_cr']} sortConfig={sortConfig} requestSort={requestSort} align="right"/>}
                        <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{isInsiderTable ? 'Person Name & Category' : 'Entity Name'}</th>
                        <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction</th>
                        <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <SortableHeaderCell title="Avg. Price" sortKey="avg_price" sortConfig={sortConfig} requestSort={requestSort} align="right"/>
                        <SortableHeaderCell title="Quantity" sortKey="quantity" sortConfig={sortConfig} requestSort={requestSort} align="right"/>
                        <SortableHeaderCell title="Value (CR)" sortKey="value_cr" sortConfig={sortConfig} requestSort={requestSort} align="right"/>
                        {isInsiderTable && <SortableHeaderCell title="% Holding Post" sortKey="holdings_post_pct" sortConfig={sortConfig} requestSort={requestSort} align="right"/>}
                        {showPriceChangeColumn && <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">% Change Since</th>}
                        <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {items.map((deal, index) => (
                         <tr
                           key={deal.id}
                           className="hover:bg-gray-50 transition-colors cursor-pointer animate-fadeInUp"
                           style={{ animationDelay: `${index * 30}ms` }}
                           onClick={() => onRowClick(deal)}
                         >
                            {showInvestorColumn && <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-blue-600"><Link to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${deal.linked_investor_id}`} onClick={e => e.stopPropagation()} className="hover:underline">{deal.investor?.primary_name}</Link></td>}
                            {showCompanyColumn && <td className="px-4 py-3 whitespace-nowrap"><Link to={`${RoutesPath.COMPANY_PAGE_BASE}/${deal.company.id}`} onClick={e => e.stopPropagation()} className="text-sm font-medium text-gray-900 hover:underline">{deal.company.company_name}</Link></td>}
                            {showCompanyColumn && <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">{deal.company.market_cap_cr?.toLocaleString('en-IN')}</td>}
                            {!showCompanyColumn && <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">{deal.company.market_cap_cr?.toLocaleString('en-IN')}</td>}
                            <td className="px-4 py-3 whitespace-nowrap text-sm">{deal.investor ? <Link to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${deal.investor.id}`} onClick={e => e.stopPropagation()} className="text-blue-600 hover:underline">{deal.entity_name}</Link> : deal.entity_name}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`inline-flex items-center justify-center min-w-16 px-3 py-1 text-xs font-bold uppercase rounded-md ${getTransactionPillClasses(deal.transaction_type)}`}>
                                    {deal.transaction_type}
                                </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{new Date(deal.deal_date).toLocaleDateString('en-GB')}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">{deal.avg_price.toFixed(2)}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">{deal.quantity.toLocaleString('en-IN')}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-800 font-semibold text-right">{deal.value_cr.toFixed(2)}</td>
                            {isInsiderTable && <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 text-right">{deal.holdings_post_pct?.toFixed(2)}%</td>}
                            {showPriceChangeColumn && <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-semibold">{deal.priceChangeSinceSaved}</td>}
                            <td className="px-4 py-3 whitespace-nowrap text-center" onClick={(e) => e.stopPropagation()}>
                               {renderActions(deal, deal.savedItem)}
                             </td>
                         </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default LargeDealsTable;