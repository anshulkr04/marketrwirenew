import React, { useState, useCallback, useEffect, useRef, createElement as h, Fragment } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { 
  AnyItem, 
  SavedItemType, 
  SavedItemContent, 
  AnnouncementItem, 
  LargeDeal, 
  FinancialResult 
} from '../types';
import Button from '../components/ui/Button';

// Props interface for the hook
interface UseSaveActionProps {
  onUpdate?: () => void;
}

// Type guard for items with company
interface ItemWithCompany {
  company: {
    company_name: string;
  };
}

const hasCompany = (item: AnyItem): item is AnyItem & ItemWithCompany => {
  return (
    'company' in item &&
    typeof item.company === 'object' &&
    item.company !== null &&
    'company_name' in item.company
  );
};

// Get display information for different item types
const getItemDisplayInfo = (item: AnyItem, itemType: SavedItemType) => {
  const companyName = hasCompany(item) ? item.company.company_name : 'Unknown Company';
  
  let description = '';
  
  switch (itemType) {
    case 'ANNOUNCEMENT': {
      const announcement = item as AnnouncementItem;
      description = announcement.headline || 'Announcement';
      break;
    }
    case 'FINANCIAL_RESULT': {
      const financial = item as FinancialResult;
      description = `Financial Results - ${financial.period || 'N/A'}`;
      break;
    }
    case 'LARGE_DEAL': {
      const deal = item as LargeDeal;
      description = `${deal.deal_type || 'Deal'} by ${deal.entity_name || 'Unknown Entity'}`;
      break;
    }
    default:
      description = itemType.replace(/_/g, ' ').toLowerCase();
  }
  
  return { companyName, description };
};

// Mobile Save Sheet Component
interface MobileSaveSheetProps {
  isOpen: boolean;
  onClose: () => void;
  item: AnyItem;
  itemType: SavedItemType;
  onConfirm: (note: string) => void;
  initialNote: string;
  isEditing: boolean;
  savedAt?: string;
}

const MobileSaveSheet = ({
  isOpen,
  onClose,
  item,
  itemType,
  onConfirm,
  initialNote,
  isEditing,
  savedAt,
}: MobileSaveSheetProps) => {
  const [note, setNote] = useState(initialNote);
  const [isVisible, setIsVisible] = useState(false);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      setNote(initialNote);
      // Trigger animation
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 10);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [isOpen, initialNote]);
  
  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(onClose, 300); // Wait for animation
  }, [onClose]);
  
  const handleConfirm = useCallback(() => {
    onConfirm(note);
  }, [note, onConfirm]);
  
  if (!isOpen) return null;
  
  const { companyName, description } = getItemDisplayInfo(item, itemType);
  
  return h(Fragment, null,
    // Backdrop
    h('div', {
      className: `fixed inset-0 bg-black z-[60] transition-opacity duration-300 ${
        isVisible ? 'bg-opacity-50' : 'bg-opacity-0'
      }`,
      onClick: handleClose,
      'aria-hidden': 'true'
    }),
    
    // Sheet
    h('div', {
      className: `fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-lg z-[70] transition-transform duration-300 ${
        isVisible ? 'translate-y-0' : 'translate-y-full'
      }`,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'mobile-sheet-title',
      style: { paddingBottom: 'env(safe-area-inset-bottom)' }
    },
      h('div', { className: 'flex justify-between items-center p-4 border-b border-gray-200' },
        h('button', {
          onClick: handleClose,
          className: 'text-blue-600 text-base hover:text-blue-700 transition-colors',
          'aria-label': 'Cancel'
        }, 'Cancel'),
        h('h2', {
          id: 'mobile-sheet-title',
          className: 'font-semibold text-lg text-gray-800'
        }, isEditing ? 'Edit Note' : 'Save Item'),
        h('button', {
          onClick: handleConfirm,
          className: 'text-blue-600 text-base font-bold hover:text-blue-700 transition-colors',
          'aria-label': 'Save'
        }, 'Save')
      ),
      
      h('div', { className: 'p-4 max-h-[60vh] overflow-y-auto' },
        h('div', { className: 'mb-4 bg-gray-50 p-3 rounded-md border border-gray-200' },
          h('p', { className: 'text-sm font-medium text-gray-800 truncate' }, companyName),
          h('p', { className: 'text-sm text-gray-600 truncate' }, description),
          (isEditing && savedAt) && h('p', { className: 'text-xs text-gray-500 mt-2' }, `Saved on: ${new Date(savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`)
        ),
        
        h('label', {
          htmlFor: 'mobile-note-textarea',
          className: 'text-sm font-medium text-gray-700 mb-1 block'
        }, 'Add an optional note'),
        h('textarea', {
          id: 'mobile-note-textarea',
          ref: textAreaRef,
          value: note,
          onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value),
          placeholder: 'Your notes here...',
          rows: 5,
          className: 'w-full p-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm transition-colors',
          'aria-describedby': 'note-description'
        }),
        h('span', {
          id: 'note-description',
          className: 'sr-only'
        }, 'Optional note for the saved item')
      )
    )
  );
};

// Desktop Save Modal Component
interface DesktopSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: AnyItem;
  itemType: SavedItemType;
  onConfirm: (note: string) => void;
  initialNote: string;
  isEditing: boolean;
  savedAt?: string;
}

const DesktopSaveModal = ({
  isOpen,
  onClose,
  item,
  itemType,
  onConfirm,
  initialNote,
  isEditing,
  savedAt,
}: DesktopSaveModalProps) => {
  const [note, setNote] = useState(initialNote);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      setNote(initialNote);
      // Only autofocus on desktop to prevent mobile keyboard from popping up
      if (window.innerWidth >= 1024) {
        setTimeout(() => textAreaRef.current?.focus(), 100);
      }
    }
  }, [isOpen, initialNote]);
  
  const handleConfirm = useCallback(() => {
    onConfirm(note);
  }, [note, onConfirm]);
  
  if (!isOpen) return null;
  
  const { companyName, description } = getItemDisplayInfo(item, itemType);
  
  return h('div', {
    className: 'fixed inset-0 bg-gray-600 bg-opacity-50 z-[60] flex items-center justify-center p-4',
    onClick: onClose,
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'desktop-modal-title'
  },
    h('div', {
      className: 'relative mx-auto p-6 w-full max-w-lg shadow-xl rounded-md bg-white',
      onClick: (e: React.MouseEvent) => e.stopPropagation()
    },
      h('h3', {
        id: 'desktop-modal-title',
        className: 'text-lg font-medium text-gray-900 mb-4'
      }, isEditing ? 'Edit Note' : 'Save Item'),
      
      h('div', { className: 'mb-4 bg-gray-50 p-3 rounded-md border border-gray-200' },
        h('p', { className: 'text-sm font-medium text-gray-800 truncate' }, companyName),
        h('p', { className: 'text-sm text-gray-600' }, description),
        (isEditing && savedAt) && h('p', { className: 'text-xs text-gray-500 mt-2' }, `Saved on: ${new Date(savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`)
      ),
      
      h('label', {
        htmlFor: 'desktop-note-textarea',
        className: 'text-sm font-medium text-gray-700 mb-1 block'
      }, 'Add an optional note'),
      h('textarea', {
        id: 'desktop-note-textarea',
        ref: textAreaRef,
        value: note,
        onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value),
        placeholder: 'Your notes here...',
        rows: 4,
        className: 'w-full p-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm transition-colors'
      }),
      
      h('div', { className: 'flex justify-end space-x-3 mt-4' },
        h(Button, { variant: 'secondary', onClick: onClose }, 'Cancel'),
        h(Button, { variant: 'primary', onClick: handleConfirm }, 
          isEditing ? 'Save Note' : 'Save Item'
        )
      )
    )
  );
};

// Edit/Unsave Modal
interface EditOrUnsaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: AnyItem;
  itemType: SavedItemType;
  onConfirmUnsave: () => void;
  onConfirmUpdate: (note: string) => void;
  existingNote?: string;
}

const EditOrUnsaveModal = ({
  isOpen,
  onClose,
  item,
  itemType,
  onConfirmUnsave,
  onConfirmUpdate,
  existingNote = ''
}: EditOrUnsaveModalProps) => {
  const [note, setNote] = useState(existingNote);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      setNote(existingNote);
      // Only autofocus on desktop to prevent mobile keyboard from popping up
      if (window.innerWidth >= 1024) {
        setTimeout(() => textAreaRef.current?.focus(), 100);
      }
    }
  }, [isOpen, existingNote]);

  const handleUpdate = () => {
    onConfirmUpdate(note);
  };

  if (!isOpen) return null;

  const { companyName, description } = getItemDisplayInfo(item, itemType);

  return h('div', {
    className: 'fixed inset-0 bg-gray-600 bg-opacity-50 z-[60] flex items-center justify-center p-4',
    onClick: onClose,
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'edit-unsave-title'
  },
    h('div', {
      className: 'relative mx-auto p-6 w-full max-w-lg shadow-xl rounded-md bg-white',
      onClick: (e: React.MouseEvent) => e.stopPropagation()
    },
      h('h3', {
        id: 'edit-unsave-title',
        className: 'text-lg font-medium text-gray-900 mb-4'
      }, 'Edit Saved Item'),

      h('div', { className: 'mb-4 bg-gray-50 p-3 rounded-md border border-gray-200' },
        h('p', { className: 'text-sm font-medium text-gray-800 truncate' }, companyName),
        h('p', { className: 'text-sm text-gray-600' }, description)
      ),
      
      h('label', {
        htmlFor: 'edit-note-textarea',
        className: 'text-sm font-medium text-gray-700 mb-1 block'
      }, 'Your Note'),
      h('textarea', {
        id: 'edit-note-textarea',
        ref: textAreaRef,
        value: note,
        onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value),
        placeholder: 'Add an optional note...',
        rows: 4,
        className: 'w-full p-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm transition-colors'
      }),
      
      h('div', { className: 'flex justify-between items-center mt-4' },
        h(Button, { variant: 'danger', size: 'sm', onClick: onConfirmUnsave }, 'Unsave Item'),
        h('div', { className: 'flex space-x-3' },
          h(Button, { variant: 'secondary', onClick: onClose }, 'Cancel'),
          h(Button, { variant: 'primary', onClick: handleUpdate }, 'Save Note')
        )
      )
    )
  );
};


// Main hook
export const useSaveAction = ({ onUpdate }: UseSaveActionProps = {}) => {
  const { 
    saveItem, 
    unsaveItem, 
    updateItemNote, 
    getItemNotes, 
    isItemSaved,
    getSavedItemDetails
  } = useAppContext();
  
  const [modalState, setModalState] = useState<{
    type: 'save' | 'unsave' | null;
    item: AnyItem | null;
    itemType: SavedItemType | null;
  }>({
    type: null,
    item: null,
    itemType: null
  });
  
  const openSaveModal = useCallback((item: AnyItem, itemType: SavedItemType) => {
    setModalState({ type: 'save', item, itemType });
  }, []);
  
  const openUnsaveModal = useCallback((item: AnyItem, itemType: SavedItemType) => {
    // Always show the edit/unsave modal if the item is saved.
    setModalState({ type: 'unsave', item, itemType });
  }, []);
  
  const closeModal = useCallback(() => {
    setModalState({ type: null, item: null, itemType: null });
  }, []);
  
  const handleSaveConfirm = useCallback((note: string) => {
    const { item, itemType } = modalState;
    if (!item || !itemType) return;
    
    try {
      if (isItemSaved(item.id, itemType)) {
        updateItemNote(item.id, itemType, note);
      } else {
        saveItem(item as SavedItemContent, itemType, note);
      }
      onUpdate?.();
      closeModal();
    } catch (error) {
      console.error('Failed to save item:', error);
      // Could show error toast here
    }
  }, [modalState, isItemSaved, updateItemNote, saveItem, onUpdate, closeModal]);
  
  const handleUnsaveConfirm = useCallback(() => {
    const { item, itemType } = modalState;
    if (!item || !itemType) return;
    
    try {
      unsaveItem(item.id, itemType);
      onUpdate?.();
      closeModal();
    } catch (error) {
      console.error('Failed to unsave item:', error);
      // Could show error toast here
    }
  }, [modalState, unsaveItem, onUpdate, closeModal]);
  
  // Component that renders the appropriate modal
  const SaveActionModals = useCallback(() => {
    const { type, item, itemType } = modalState;
    if (!item || !itemType) return null;
    
    const savedDetails = getSavedItemDetails(item.id, itemType);
    const existingNote = savedDetails?.note || '';
    const savedAt = savedDetails?.saved_at;
    const isEditing = type === 'save' && !!savedDetails;
    
    if (type === 'save') {
      // Always show the modal for editing. On mobile, show a sheet for adding new.
      const showSheetOnMobile = !isEditing;

      return h(Fragment, null,
        // Desktop modal for new saves and all edits on all screen sizes.
        // It's hidden on small screens only when we want to show the sheet instead.
        h('div', { className: showSheetOnMobile ? 'hidden lg:block' : '' },
          h(DesktopSaveModal, {
            isOpen: true,
            onClose: closeModal,
            item: item,
            itemType: itemType,
            onConfirm: handleSaveConfirm,
            initialNote: existingNote,
            isEditing: isEditing,
            savedAt: savedAt
          })
        ),
        // Mobile sheet only for new saves
        showSheetOnMobile && h('div', { className: 'lg:hidden' },
          h(MobileSaveSheet, {
            isOpen: true,
            onClose: closeModal,
            item: item,
            itemType: itemType,
            onConfirm: handleSaveConfirm,
            initialNote: existingNote,
            isEditing: isEditing,
            savedAt: savedAt
          })
        )
      );
    }
    
    if (type === 'unsave') {
      return h(EditOrUnsaveModal, {
        isOpen: true,
        onClose: closeModal,
        item: item,
        itemType: itemType,
        onConfirmUnsave: handleUnsaveConfirm,
        onConfirmUpdate: handleSaveConfirm,
        existingNote: existingNote
      });
    }
    
    return null;
  }, [modalState, getSavedItemDetails, closeModal, handleSaveConfirm, handleUnsaveConfirm]);
  
  return {
    openSaveModal,
    openUnsaveModal,
    SaveActionModals
  };
};
