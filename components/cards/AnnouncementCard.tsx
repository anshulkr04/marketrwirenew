import React from 'react';
import { Link } from 'react-router-dom';
import { AnnouncementItem, Investor, Sentiment } from '../../types';
import { IconBookmark, IconBookmarkFilled, IconShare, IconDownload, RoutesPath, IconChevronRight, IconEdit, IconTrash } from '../../constants';

interface AnnouncementCardProps {
  announcement: AnnouncementItem;
  isRead: boolean;
  onSaveToggle?: (item: AnnouncementItem) => void;
  onShare: (item: AnnouncementItem) => void;
  onDownload: (item: AnnouncementItem) => void;
  onClick: (item: AnnouncementItem) => void;
  mentionedInvestors?: Investor[];
  showCategory?: boolean;
  priceChangeSinceSaved?: React.ReactNode;
  onEditNote?: (item: AnnouncementItem) => void;
  onUnsave?: (item: AnnouncementItem) => void;
  isSelected?: boolean;
  showSentiment?: boolean;
  isSavedPage?: boolean;
}

const CategoryTag: React.FC<{ category: string; to?: string }> = ({ category, to }) => {
    const content = category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    const className = `bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-md flex-shrink-0`;
  
    if (to) {
      return (
        <Link to={to} className={`${className} hover:bg-gray-200 transition-colors`} onClick={(e) => { e.stopPropagation() }}>
          {content}
        </Link>
      );
    }
  
    return (
      <span className={className}>
        {content}
      </span>
    );
};

const formatDateTimeForDisplay = (isoDateString: string): string => {
    try {
        const dateObj = new Date(isoDateString);
        if (isNaN(dateObj.getTime())) throw new Error("Invalid date");

        const dateOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' };
        const date = dateObj.toLocaleDateString('en-GB', dateOptions); 

        const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata', hour12: false };
        const time = dateObj.toLocaleTimeString('en-GB', timeOptions) + ' IST'; 
        
        return `${date}, ${time}`;
    } catch (e) {
        const [datePart] = isoDateString.split('T');
        return datePart;
    }
};
  

const AnnouncementCard: React.FC<AnnouncementCardProps> = ({ announcement, isRead, onSaveToggle, onShare, onDownload, onClick, mentionedInvestors, showCategory = true, priceChangeSinceSaved, onEditNote, onUnsave, isSelected, showSentiment = true, isSavedPage = false }) => {
  const { company, headline, category_value, published_at, ai_sentiment, isSaved } = announcement;
  
  const sentimentBGColor =
    ai_sentiment === Sentiment.Positive
      ? 'bg-green-500'
      : ai_sentiment === Sentiment.Negative
      ? 'bg-red-500'
      : 'bg-yellow-400';

  const handleActionClick = (e: React.MouseEvent, action: (item: AnnouncementItem) => void) => {
    e.stopPropagation();
    action(announcement);
  };
  
  return (
    <div
      onClick={() => onClick(announcement)}
      className={`bg-white p-4 cursor-pointer rounded-lg border shadow-sm transition-all duration-200 ${isRead && !isSelected ? 'opacity-70' : ''} ${isSelected ? 'border-gray-400 shadow-md' : 'border-gray-200 hover:border-gray-300 hover:shadow-md'}`}
    >
      {/* Header */}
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
          {mentionedInvestors && mentionedInvestors.length > 0 && (
            <div className="text-xs text-gray-500 mt-0.5 truncate">
              <span className="mr-1">Mentioned:</span>
              <Link to={`${RoutesPath.INVESTOR_PROFILE_BASE}/${mentionedInvestors[0].id}`} onClick={e => e.stopPropagation()} className="hover:underline text-blue-600 font-medium">
                {mentionedInvestors[0].primary_name}
              </Link>
              {mentionedInvestors.length > 1 && (
                <span className="ml-1 text-gray-500 font-normal">
                  +{mentionedInvestors.length - 1} more
                </span>
              )}
            </div>
          )}
        </div>
        {showCategory && (
            <div className="flex items-center space-x-2">
                <CategoryTag category={category_value} to={`${RoutesPath.CATEGORY_PAGE_BASE}/${category_value}`} />
                <IconChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
        )}
      </div>

      {/* Headline */}
      <div className="my-4">
        <p className="text-base text-gray-800 leading-snug">{headline}</p>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center">
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1">
          <div className="flex items-center space-x-2">
            {showSentiment && <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${sentimentBGColor}`} title={ai_sentiment}></div>}
            <p className="text-xs text-gray-500">{formatDateTimeForDisplay(published_at)}</p>
          </div>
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

export default React.memo(AnnouncementCard);