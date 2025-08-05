import React from 'react';
import { Link } from 'react-router-dom';
import { RoutesPath, IconChartBar, IconUsers, IconFilter, IconLayoutDashboard } from '../../constants';
import { useAppContext } from '../../contexts/AppContext';

const EndOfFeed: React.FC = () => {
  const { toggleMobileFilter, isFilterAvailable } = useAppContext();

  const suggestions = [
    {
      label: 'Explore Market Data',
      icon: <IconChartBar className="w-5 h-5" />,
      isLink: true,
      path: RoutesPath.MARKET_FEED,
      visible: true,
    },
    {
      label: 'Discover Investors',
      icon: <IconUsers className="w-5 h-5" />,
      isLink: true,
      path: RoutesPath.MANAGE_INVESTORS,
      visible: true,
    },
    {
      label: 'Adjust Filters',
      icon: <IconFilter className="w-5 h-5" />,
      isLink: false,
      action: toggleMobileFilter,
      visible: isFilterAvailable,
    },
    {
      label: 'Back to Dashboard',
      icon: <IconLayoutDashboard className="w-5 h-5" />,
      isLink: true,
      path: RoutesPath.DASHBOARD,
      visible: true,
    },
  ];

  return (
    <div className="text-center py-8 px-4">
      <h3 className="text-lg font-semibold text-gray-700">You're all caught up!</h3>
      <p className="text-sm text-gray-500 mt-1 mb-6">Here are a few things you can do next:</p>
      <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
        {suggestions.filter(s => s.visible).map((suggestion) => {
          const content = (
            <div className="flex flex-col items-center justify-center space-y-2 h-full">
              {suggestion.icon}
              <span className="text-xs font-medium text-center">{suggestion.label}</span>
            </div>
          );

          const className = "block p-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors h-24";

          if (suggestion.isLink) {
            return (
              <Link key={suggestion.label} to={suggestion.path!} className={className}>
                {content}
              </Link>
            );
          }
          return (
            <button key={suggestion.label} onClick={suggestion.action as () => void} className={`${className} w-full`}>
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default EndOfFeed;