import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Command, Search, Plus, Image, Download, Trash2, Settings, Shield, Folder, Sparkles } from 'lucide-react';
import { Page, Board } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  pages: Page[];
  boards: Board[];
  onSelectPage: (id: string) => void;
  onOpenAddBookmark: () => void;
  onOpenAddBoard: () => void;
  onOpenAddPage: () => void;
  onTogglePrivacy: () => void;
  onOpenWallpaper: () => void;
  onOpenImport: () => void;
  onOpenTrash: () => void;
  onOpenSettings: () => void;
}

interface CommandItem {
  id: string;
  category: 'Actions' | 'Navigation';
  label: string;
  shortcut?: string;
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  pages,
  boards,
  onSelectPage,
  onOpenAddBookmark,
  onOpenAddBoard,
  onOpenAddPage,
  onTogglePrivacy,
  onOpenWallpaper,
  onOpenImport,
  onOpenTrash,
  onOpenSettings,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const actionCommands: CommandItem[] = [
    {
      id: 'cmd-add-bm',
      category: 'Actions',
      label: 'Add Bookmark',
      icon: <Plus className="w-4 h-4 text-cyan-400" />,
      action: onOpenAddBookmark,
    },
    {
      id: 'cmd-add-board',
      category: 'Actions',
      label: 'Create Board',
      icon: <Plus className="w-4 h-4 text-emerald-400" />,
      action: onOpenAddBoard,
    },
    {
      id: 'cmd-add-page',
      category: 'Actions',
      label: 'Create Page',
      icon: <Plus className="w-4 h-4 text-purple-400" />,
      action: onOpenAddPage,
    },
    {
      id: 'cmd-privacy',
      category: 'Actions',
      label: 'Toggle Privacy Mode',
      icon: <Shield className="w-4 h-4 text-purple-400" />,
      action: onTogglePrivacy,
    },
    {
      id: 'cmd-wallpaper',
      category: 'Actions',
      label: 'Change Wallpaper',
      icon: <Image className="w-4 h-4 text-teal-400" />,
      action: onOpenWallpaper,
    },
    {
      id: 'cmd-import',
      category: 'Actions',
      label: 'Import Bookmarks',
      icon: <Download className="w-4 h-4 text-blue-400" />,
      action: onOpenImport,
    },
    {
      id: 'cmd-trash',
      category: 'Actions',
      label: 'Open Trash Bin',
      icon: <Trash2 className="w-4 h-4 text-rose-400" />,
      action: onOpenTrash,
    },
    {
      id: 'cmd-settings',
      category: 'Actions',
      label: 'Open Settings',
      icon: <Settings className="w-4 h-4 text-slate-400" />,
      action: onOpenSettings,
    },
  ];

  const navigationCommands: CommandItem[] = pages.map((p) => ({
    id: `nav-page-${p.id}`,
    category: 'Navigation',
    label: `Switch to "${p.title}" Page`,
    icon: <Folder className="w-4 h-4 text-cyan-400" />,
    action: () => onSelectPage(p.id),
  }));

  const allCommands = [...actionCommands, ...navigationCommands];

  const filteredCommands = query
    ? allCommands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
    : allCommands;

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredCommands.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredCommands.length - 1));
    } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
      e.preventDefault();
      filteredCommands[selectedIndex].action();
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Command Palette Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.18 }}
          className="relative w-full max-w-xl glass-panel rounded-2xl p-3 shadow-2xl border border-white/10 z-10 overflow-hidden"
        >
          {/* Search Header */}
          <div className="flex items-center space-x-3 px-3 py-2.5 border-b border-white/10">
            <Command className="w-5 h-5 text-cyan-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command or search workspace..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
            />
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 border border-white/10 text-slate-400">
              ESC to close
            </span>
          </div>

          {/* Commands List */}
          <div className="max-h-80 overflow-y-auto no-scrollbar p-2 space-y-1 my-1">
            {filteredCommands.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">No commands match &ldquo;{query}&rdquo;</div>
            ) : (
              filteredCommands.map((cmd, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      cmd.action();
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs text-left transition-colors ${
                      isSelected
                        ? 'bg-cyan-500/20 text-white border border-cyan-500/30'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {cmd.icon}
                      <span className="font-medium">{cmd.label}</span>
                    </div>
                    {cmd.shortcut && (
                      <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                        {cmd.shortcut}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
