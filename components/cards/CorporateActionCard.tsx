import React from 'react';
import { CorporateActionItem } from '../../types';
import { Link } from 'react-router-dom';
import { RoutesPath, IconBookmark, IconBookmarkFilled, IconShare, IconCalendar, IconChevronRight, IconEdit, IconTrash } from '../../constants';

const formatDateTimestamp = (isoDateString?: string) => {
    if (!isoDateString) return { date: 'N/A' };
    try {
        const dateObj = new Date(isoDateString);
        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");
        const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
        const date = dateObj.toLocaleDateString('en-GB', dateOptions);
        return { date };
    } catch (e) {
        return { date: isoDateString.split('T')[0] };
    }
};

interface CorporateActionCardProps {
  action: CorporateActionItem;
  onSaveToggle?: (item: CorporateActionItem) => void;
  onShare: (item: CorporateActionItem) => void;
  onClick: (item: CorporateActionItem) => void;
  onEditNote?: (item: CorporateActionItem) => void;
  onUnsave?: (item: CorporateActionItem) => void;
  priceChangeSinceSaved?: React.ReactNode;
  isSavedPage?: boolean;
}

const CorporateActionCard: React.FC<CorporateActionCardProps> = ({ action, onSaveToggle, onShare, onClick, onEditNote, onUnsave, priceChangeSinceSaved, isSavedPage = false }) => {
    const { company, action_type, details, date: actionDate, isSaved } = action;
    const { date } = formatDateTimestamp(actionDate);

    const handleActionClick = (e: React.MouseEvent, actionCallback: (item: CorporateActionItem) => void) => {
        e.stopPropagation();
        actionCallback(action);
    };

    return (
        <div onClick={() => onClick(action)} className="bg-white p-4 cursor-pointer rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center mb-2">
                <div className="flex-1 min-w-0">
                    <Link
                        to={`${RoutesPath.COMPANY_PAGE_BASE}/${company.id}`}
                        onClick={e => e.stopPropagation()}
                        className="font-bold text-sm text-gray-800 hover:underline inline-block truncate max-w-full"
                        title={company.company_name}
                    >
                        {company.company_name}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">{action_type}</p>
                </div>
                <IconChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
            
            <p className="text-base text-gray-800 mb-3 leading-snug">{details}</p>

            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <div className="flex items-center text-xs text-gray-500">
                        <IconCalendar className="w-3.5 h-3.5 mr-1.5"/>
                        <span>{date}</span>
                    </div>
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

export default React.memo(CorporateActionCard);