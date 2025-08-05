import React from 'react';

// Base Skeleton component for the shimmer effect
const SkeletonBase: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

export const SkeletonText: React.FC<{ className?: string }> = ({ className }) => (
  <SkeletonBase className={`h-4 ${className}`} />
);

export const SkeletonCircle: React.FC<{ className?: string }> = ({ className }) => (
  <SkeletonBase className={`rounded-full ${className}`} />
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <SkeletonBase className={`${className}`} />
);

// Skeleton for an Announcement Card (Mobile)
export const AnnouncementCardSkeleton: React.FC<{showCategory?: boolean}> = ({ showCategory = true }) => (
    <div className="bg-white relative">
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-200"></div>
        <div className="p-4">
            <div className="flex justify-between items-start mb-2 gap-2">
                <div className="flex-1 min-w-0">
                    <SkeletonText className="w-3/5 mb-2" />
                </div>
                {showCategory && (
                    <div className="flex-shrink-0">
                        <SkeletonBlock className="w-20 h-5" />
                    </div>
                )}
            </div>
            <SkeletonText className="w-full mb-1" />
            <SkeletonText className="w-4/5 mb-3" />
            <div className="flex justify-between items-center">
                <SkeletonText className="w-24" />
            </div>
        </div>
    </div>
);

// Skeleton for an Announcement Table Row (Desktop)
export const AnnouncementTableRowSkeleton: React.FC<{ showCompany?: boolean, showCategory?: boolean }> = ({ showCompany = true, showCategory = true }) => (
  <tr>
    {showCompany && (
      <td className="px-4 py-3">
        <SkeletonText className="w-3/4 mb-2" />
        <SkeletonText className="w-1/2" />
      </td>
    )}
    {showCategory && (
      <td className="px-4 py-3">
        <SkeletonBlock className="w-24 h-5" />
      </td>
    )}
    <td className="px-4 py-3">
      <SkeletonText className="w-full mb-2" />
      <SkeletonText className="w-5/6" />
    </td>
    <td className="px-4 py-3 text-center">
      <SkeletonCircle className="w-3 h-3 mx-auto" />
    </td>
    <td className="px-4 py-3">
      <SkeletonText className="w-20" />
    </td>
    <td className="px-4 py-3">
        <div className="flex items-center space-x-2">
            <SkeletonCircle className="w-7 h-7" />
            <SkeletonCircle className="w-7 h-7" />
            <SkeletonCircle className="w-7 h-7" />
        </div>
    </td>
  </tr>
);

export const AnnouncementsTableSkeleton: React.FC<{ rows?: number, showCompany?: boolean, showCategory?: boolean }> = ({ rows = 10, showCompany = true, showCategory = true }) => (
    <table className="min-w-full divide-y divide-gray-200 table-fixed">
      <thead className="bg-gray-50">
        <tr>
          {showCompany && <th scope="col" className="px-4 py-3 w-[20%]"><SkeletonText className="w-20 h-5" /></th>}
          {showCategory && <th scope="col" className="px-4 py-3 w-[15%]"><SkeletonText className="w-20 h-5" /></th>}
          <th scope="col" className="px-4 py-3 w-[30%]"><SkeletonText className="w-20 h-5" /></th>
          <th scope="col" className="px-4 py-3 text-center w-[5%]"><SkeletonText className="w-16 h-5 mx-auto" /></th>
          <th scope="col" className="px-4 py-3 w-[10%]"><SkeletonText className="w-20 h-5" /></th>
          <th scope="col" className="px-4 py-3 w-[10%]"><SkeletonText className="w-16 h-5" /></th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, i) => (
          <AnnouncementTableRowSkeleton key={i} showCompany={showCompany} showCategory={showCategory} />
        ))}
      </tbody>
    </table>
);

export const DashboardFeedSkeleton: React.FC = () => (
    <div className="space-y-4">
        <div>
            <SkeletonText className="w-24 h-4 px-3 pb-1" />
            <div className="border border-gray-200 rounded-md divide-y divide-gray-200">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="p-3">
                        <div className="flex justify-between items-start gap-3">
                            <div className="flex-grow">
                                <SkeletonText className="w-4/5 mb-2" />
                                <SkeletonText className="w-full" />
                            </div>
                            <SkeletonText className="w-16 flex-shrink-0" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
        <div className="flex items-center pt-4">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink-0 mx-4 text-xs font-semibold text-gray-500 uppercase">older</span>
            <div className="flex-grow border-t border-gray-300"></div>
        </div>
        <div>
            <div className="border border-gray-200 rounded-md divide-y divide-gray-200">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-3">
                        <div className="flex justify-between items-start gap-3">
                            <div className="flex-grow">
                                <SkeletonText className="w-4/5 mb-2" />
                                <SkeletonText className="w-full" />
                            </div>
                            <SkeletonText className="w-16 flex-shrink-0" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export const DashboardSidebarWidgetSkeleton: React.FC = () => (
    <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
            <SkeletonText className="w-32 h-6" />
            <SkeletonText className="w-12 h-4" />
        </div>
        <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
                <div key={i}>
                    <SkeletonText className="w-4/5 mb-2" />
                    <SkeletonText className="w-1/2" />
                </div>
            ))}
        </div>
    </div>
);

export const FinancialResultsTableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full border-t border-b table-fixed">
            <thead className="bg-gray-50">
                <tr>
                    <th colSpan={13} className="p-2 border-b"><SkeletonText className="w-full h-8"/></th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {Array.from({ length: rows }).map((_, i) => (
                <tr key={i}>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4 mb-2"/><SkeletonText className="w-1/2"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                    <td className="px-2 py-4"><SkeletonText className="w-3/4"/></td>
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);

export const DetailViewSkeleton: React.FC = () => (
    <div className="p-4 h-full flex flex-col">
        <div className="flex-shrink-0 p-4 border-b border-gray-200 bg-gray-50 space-y-3">
            <div className="space-y-2">
                <SkeletonText className="w-1/2 h-6" />
                <SkeletonText className="w-1/4 h-4" />
            </div>
            <div className="flex items-center space-x-2">
                <SkeletonBlock className="w-24 h-8" />
                <SkeletonBlock className="w-20 h-8" />
                <SkeletonBlock className="w-28 h-8" />
            </div>
        </div>
        <div className="flex-grow p-4 overflow-y-auto space-y-4">
            <SkeletonText className="w-3/4 h-7 mb-2" />
            <SkeletonText className="w-1/3 h-4 mb-4" />
            <SkeletonText className="w-full" />
            <SkeletonText className="w-full" />
            <SkeletonText className="w-5/6" />
            <br/>
            <SkeletonText className="w-full" />
            <SkeletonText className="w-2/3" />
        </div>
    </div>
);
