import React from 'react';

interface DetailViewPanelProps {
  breadcrumbs: React.ReactNode;
  title: React.ReactNode;
  metaInfo: React.ReactNode;
  actionButtons: React.ReactNode;
  children: React.ReactNode;
  isBoxed?: boolean;
  note?: string | null;
  priceChangeSinceSaved?: React.ReactNode;
}

const DetailViewPanel: React.FC<DetailViewPanelProps> = ({
  breadcrumbs,
  title,
  metaInfo,
  actionButtons,
  children,
  isBoxed = true,
  note,
  priceChangeSinceSaved,
}) => {
  const containerClasses = isBoxed 
    ? "max-w-[720px] mx-auto px-12 pt-14 pb-6 w-full" 
    : "w-full px-12 pt-14 pb-6";

  return (
    <div className={containerClasses}>
      <div className="pb-4 border-b border-gray-200 mb-8">
        {breadcrumbs}
      </div>
      
      <h1 className="text-[32px] leading-[1.3] font-bold text-gray-900 mb-6" id="detail-view-title">{title}</h1>
      
      <div className="flex justify-between items-center pb-8 mb-12 border-b border-[#f0f0f0] gap-4">
        {metaInfo}
        <div className="flex-shrink-0">
          {actionButtons}
        </div>
      </div>
      
      {(note || priceChangeSinceSaved) && (
        <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-md space-y-3">
          {priceChangeSinceSaved && (
            <p className="text-sm">
              <span className="font-semibold text-yellow-800 mr-2">% change since saved:</span>
              <span className="text-yellow-900 font-medium">{priceChangeSinceSaved}</span>
            </p>
          )}
          {note && (
            <div>
              <h4 className="font-semibold text-sm text-yellow-800">Your Note:</h4>
              <p className="text-sm text-yellow-700 italic mt-1 whitespace-pre-wrap">{note}</p>
            </div>
          )}
        </div>
      )}

      {children}
    </div>
  );
};

export default DetailViewPanel;