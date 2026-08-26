import React from 'react';
import { Plus, Inbox, Search, Trash2, FolderPlus, BookmarkPlus, Sparkles } from 'lucide-react';

export type EmptyStateType =
  | 'empty-page'
  | 'empty-board'
  | 'empty-inbox'
  | 'empty-search'
  | 'empty-trash'
  | 'no-bookmarks';

interface EmptyStateProps {
  type: EmptyStateType;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  primaryActionLabel?: string;
  secondaryActionLabel?: string;
  customMessage?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type,
  onPrimaryAction,
  onSecondaryAction,
  primaryActionLabel,
  secondaryActionLabel,
  customMessage,
}) => {
  const config = {
    'empty-page': {
      icon: <FolderPlus className="w-8 h-8 text-cyan-400" />,
      title: 'This Page is Empty',
      description: 'Create your first bookmark board or import existing bookmarks to get started.',
      primaryBtn: 'Create Board',
      secondaryBtn: 'Add Bookmark',
    },
    'empty-board': {
      icon: <BookmarkPlus className="w-8 h-8 text-emerald-400" />,
      title: 'No Bookmarks Yet',
      description: 'Add your favorite links or use Quick Save (Ctrl+Shift+Y) while browsing.',
      primaryBtn: 'Add Bookmark',
      secondaryBtn: undefined,
    },
    'empty-inbox': {
      icon: <Inbox className="w-8 h-8 text-purple-400" />,
      title: 'Inbox is Clear',
      description: 'Quick Save tabs from anywhere on the web using Ctrl+Shift+Y to collect links here.',
      primaryBtn: 'Add Bookmark',
      secondaryBtn: undefined,
    },
    'empty-search': {
      icon: <Search className="w-8 h-8 text-amber-400" />,
      title: 'No Matching Results',
      description: customMessage || 'Try searching for another keyword, URL, or scope filter.',
      primaryBtn: undefined,
      secondaryBtn: undefined,
    },
    'empty-trash': {
      icon: <Trash2 className="w-8 h-8 text-slate-400" />,
      title: 'Trash is Empty',
      description: 'Deleted bookmarks, boards, and pages will appear here temporarily before permanent deletion.',
      primaryBtn: undefined,
      secondaryBtn: undefined,
    },
    'no-bookmarks': {
      icon: <Sparkles className="w-8 h-8 text-cyan-400" />,
      title: 'Welcome to TabCraft',
      description: 'Craft your web workspace. Create boards, organize bookmarks, and save links instantly.',
      primaryBtn: 'Create First Board',
      secondaryBtn: 'Import Chrome Bookmarks',
    },
  }[type];

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center glass-panel rounded-2xl border border-white/10 my-4 max-w-md mx-auto">
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-4 shadow-inner">
        {config.icon}
      </div>

      <h4 className="text-base font-semibold text-white mb-1.5 tracking-tight">{config.title}</h4>
      <p className="text-xs text-slate-400 max-w-sm mb-6 leading-relaxed">{config.description}</p>

      <div className="flex items-center justify-center space-x-3">
        {onPrimaryAction && (
          <button
            onClick={onPrimaryAction}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-semibold text-xs shadow-lg shadow-cyan-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus className="w-4 h-4" />
            <span>{primaryActionLabel || config.primaryBtn}</span>
          </button>
        )}

        {onSecondaryAction && config.secondaryBtn && (
          <button
            onClick={onSecondaryAction}
            className="px-4 py-2 rounded-xl glass-button text-xs font-medium text-slate-300 hover:text-white"
          >
            {secondaryActionLabel || config.secondaryBtn}
          </button>
        )}
      </div>
    </div>
  );
};
