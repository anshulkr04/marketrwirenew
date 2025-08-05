import React from 'react';
import { IconChevronDown } from '../../constants';

interface MobileTopBarProps {
  title: React.ReactNode;
  isVisible: boolean;
  rightAction?: {
    icon: React.ReactNode;
    onClick: () => void;
    ariaLabel: string;
  };
  onTitleClick?: () => void;
}

const MobileTopBar: React.FC<MobileTopBarProps> = ({ title, isVisible, rightAction, onTitleClick }) => {
  const TitleWrapper: React.ElementType = onTitleClick ? 'button' : 'div';
  const wrapperProps: { onClick?: () => void; className: string } = {
    onClick: onTitleClick,
    className: "text-lg font-semibold text-gray-800 absolute left-1/2 -translate-x-1/2 max-w-[60vw] flex items-center justify-center"
  };

  if (!onTitleClick) {
    delete wrapperProps.onClick;
  }

  return (
    <div
      className={`lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-20 flex items-center justify-between px-4 transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <div className="flex-shrink-0 w-8 h-8">
      </div>
       <TitleWrapper {...wrapperProps}>
        {title}
        {onTitleClick && <IconChevronDown className="w-4 h-4 ml-1.5 text-gray-500 flex-shrink-0" />}
      </TitleWrapper>
      <div className="w-8 h-8 flex-shrink-0 flex items-center justify-end">
        {rightAction && (
          <button onClick={rightAction.onClick} aria-label={rightAction.ariaLabel} className="p-1 rounded-full text-gray-600 hover:bg-gray-100">
            {rightAction.icon}
          </button>
        )}
      </div>
    </div>
  );
};

export default MobileTopBar;