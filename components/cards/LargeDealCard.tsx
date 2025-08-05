import React from 'react';
import { LargeDeal } from '../../types';
import { Link } from 'react-router-dom';
import { RoutesPath, IconBookmark, IconBookmarkFilled, IconShare, IconChevronRight, IconEdit, IconTrash } from '../../constants';

const formatNumber = (value: number | undefined | null) => {
    if (value === undefined || value === null) return 'N/A';
    return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
};

const formatDateTimestamp = (isoDateString?: string) => {
    if (!isoDateString) return { date: 'N/A' };
    try {
        const dateObj = new Date(isoDateString);
        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");
        const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
        const date = dateObj.toLocaleDateString('en-GB', dateOptions);
        return { date };
    } catch (e) {
        const [datePart] = isoDateString.split('T');
        return { date: datePart };
    }
};

interface LargeDealCardProps {
  deal: LargeDeal;
  onSaveToggle?: (item: LargeDeal) => void;
  onShare: (item: LargeDeal) => void;
  onClick: (item: LargeDeal) => void;
  isInsider?: boolean;
  onEditNote?: (item: LargeDeal) => void;
  onUnsave?: (item: LargeDeal) => void;
  priceChangeSinceSaved?: React.ReactNode;
  isSavedPage?: boolean;
}

const LargeDealCard: React.FC<LargeDealCardProps> = ({ deal, onSaveToggle, onShare, onClick, onEditNote, onUnsave, priceChangeSinceSaved, isSavedPage = false }) => {
    const { company, deal_date, transaction_type, entity_name, value_cr, isSaved, investor, quantity, avg_price } = deal;
    const { date } = formatDateTimestamp(deal_date);

    const handleActionClick = (e: React.MouseEvent, action: (item: LargeDeal) => void) => {
        e.stopPropagation();
        action(deal);
    };
    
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
        <div onClick={() => onClick(deal)} className="bg-white p-4 cursor-pointer rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center mb-0.5">
                <p className="text-sm font-medium text-blue-600 hover:underline truncate pr-4" title={entity_name}>
                    {investor ? (
                        <Link to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${investor.id}`} onClick={e => e.stopPropagation()}>
                            {entity_name}
                        </Link>
                    ) : (
                        <span className="text-gray-800 hover:no-underline">{entity_name}</span>
                    )}
                </p>
                <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center justify-center min-w-16 px-3 py-1 text-xs font-bold uppercase rounded-md flex-shrink-0 ${getTransactionPillClasses(transaction_type)}`}>
                        {transaction_type}
                    </span>
                    <IconChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                </div>
            </div>

            <div className="mb-2">
                <Link
                    to={`${RoutesPath.COMPANY_PAGE_BASE}/${company.id}`}
                    onClick={e => e.stopPropagation()}
                    className="font-semibold text-sm text-gray-700 hover:underline inline-block truncate max-w-full"
                    title={company.company_name}
                >
                    {company.company_name}
                </Link>
                <div className="text-xs text-gray-500 mt-0.5">
                    MCap: ₹{formatNumber(company.market_cap_cr)} Cr
                </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center py-2 my-2">
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Quantity</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">{formatNumber(quantity)}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Avg. Price</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">₹{formatNumber(avg_price)}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Amount (Cr)</p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">₹{formatNumber(value_cr)}</p>
                </div>
            </div>

            <div className="flex justify-between items-center mt-2">
                <div className="flex items-center space-x-3">
                    <p className="text-xs text-gray-500">{date}</p>
                    {priceChangeSinceSaved && <p className="text-xs font-medium">{priceChangeSinceSaved}</p>}
                </div>
                <div className="flex items-center space-x-1 -mr-2">
                    {isSavedPage ? (
                        <>
                            <button onClick={(e) => handleActionClick(e, onShare)} title="Share" className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100">
                                <IconShare className="w-4 h-4" />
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
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default React.memo(LargeDealCard);