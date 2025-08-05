import React, { useState, useCallback, useEffect, useRef } from 'react';
import { IconLoader } from '../../constants';

interface MasterDetailLayoutProps<T extends { id: any }> {
  masterHeader: React.ReactNode;
  items: T[];
  allItems?: T[]; // The full, unsliced list of items to check against for selection validity
  renderItem: (item: T, isSelected: boolean) => React.ReactNode;
  selectedItem: T | null;
  onSelectItem: (item: T | null) => void;
  detailContent: React.ReactNode;
  placeholderContent: React.ReactNode;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  endOfFeedMessage?: React.ReactNode;
  emptyState?: React.ReactNode;
}

const MasterDetailLayout = <T extends { id: any }>({
  masterHeader,
  items,
  allItems,
  renderItem,
  selectedItem,
  onSelectItem,
  detailContent,
  placeholderContent,
  onLoadMore,
  isLoadingMore,
  hasMore,
  endOfFeedMessage = <div className="py-6 text-center text-sm text-gray-500">You've reached the end.</div>,
  emptyState = <div className="p-8 text-center text-gray-500"><p>No items found.</p></div>,
}: MasterDetailLayoutProps<T>) => {
  const [masterPanelWidth, setMasterPanelWidth] = useState(400);
  const [isResizing, setIsResizing] = useState(false);
  const masterPanelRef = useRef<HTMLDivElement | null>(null);
  const observerTargetRef = useRef<HTMLDivElement | null>(null);
  const masterScrollContainerRef = useRef<HTMLDivElement | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing && masterPanelRef.current) {
      const rect = masterPanelRef.current.getBoundingClientRect();
      const newWidth = e.clientX - rect.left;
      if (newWidth >= 320 && newWidth <= 600) {
        setMasterPanelWidth(newWidth);
      }
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    const scrollContainer = masterScrollContainerRef.current;
    if (!scrollContainer || !onLoadMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !isLoadingMore) {
          onLoadMore();
        }
      },
      { root: scrollContainer, rootMargin: '0px 0px 200px 0px', threshold: 0 }
    );

    const target = observerTargetRef.current;
    if (target) {
      observer.observe(target);
    }
    return () => {
      if (target) {
        observer.unobserve(target);
      }
    };
  }, [onLoadMore, hasMore, isLoadingMore]);
  
  // When the list of items changes (e.g., due to filtering),
  // check if the selected item is still present. If not, deselect it.
  // Use `allItems` if provided (the full list), otherwise fallback to `items`.
  useEffect(() => {
    const checkList = allItems || items;
    if (selectedItem && !checkList.some(item => item.id === selectedItem.id)) {
        onSelectItem(null);
    }
  }, [allItems, items, selectedItem, onSelectItem]);

  return (
    <div className="flex h-full">
      {/* Master Panel */}
      <div
        ref={masterPanelRef}
        className="flex flex-col border-r border-gray-200 bg-white relative"
        style={{ width: `${masterPanelWidth}px` }}
      >
        <div className="flex-shrink-0">{masterHeader}</div>

        <div ref={masterScrollContainerRef} className="overflow-y-auto flex-grow announcement-pane-scroll">
          {items.length > 0 ? (
            <>
              {items.map((item) => renderItem(item, selectedItem?.id === item.id))}
              <div ref={observerTargetRef} />
            </>
          ) : (
            emptyState
          )}
          {isLoadingMore && (
            <div className="flex justify-center items-center py-4">
              <IconLoader className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          )}
          {!isLoadingMore && hasMore === false && items.length > 0 && endOfFeedMessage}
        </div>

        <div
          onMouseDown={handleMouseDown}
          className="absolute top-0 right-0 h-full w-2 cursor-col-resize z-10 group"
        >
          <div className="w-px h-full bg-transparent group-hover:bg-gray-300 mx-auto transition-colors"></div>
        </div>
      </div>

      {/* Detail Panel */}
      <div className="flex-1 overflow-y-auto bg-white announcement-pane-scroll">
        {selectedItem ? detailContent : placeholderContent}
      </div>
    </div>
  );
};

export default MasterDetailLayout;
