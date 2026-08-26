import React, { memo } from 'react';
import { Plus, Eye, EyeOff, Image, Download, Trash2, Settings as SettingsIcon, Command } from 'lucide-react';
import { Tooltip } from '../common/Tooltip';

interface FloatingToolbarProps {
  privacyMode: boolean;
  onTogglePrivacy: () => void;
  onOpenAddBookmark: () => void;
  onOpenWallpaper: () => void;
  onOpenImport: () => void;
  onOpenTrash: () => void;
  onOpenSettings: () => void;
  onOpenCommandPalette: () => void;
  trashCount?: number;
}

const FloatingToolbarComponent: React.FC<FloatingToolbarProps> = ({
  privacyMode,
  onTogglePrivacy,
  onOpenAddBookmark,
  onOpenWallpaper,
  onOpenImport,
  onOpenTrash,
  onOpenSettings,
  onOpenCommandPalette,
  trashCount = 0,
}) => {
  return (
    <div
      style={{
        background: 'rgba(10, 15, 25, 0.16)',
        backdropFilter: 'blur(20px) saturate(125%)',
        WebkitBackdropFilter: 'blur(20px) saturate(125%)',
        border: '1px solid rgba(255, 255, 255, 0.10)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
      }}
      className="fixed right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center space-y-3 p-2 rounded-2xl select-none"
    >
      {/* Quick Add Bookmark Button */}
      <Tooltip content="Add Bookmark" position="left">
        <button
          onClick={onOpenAddBookmark}
          className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all transform hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5 font-bold" />
        </button>
      </Tooltip>

      <div className="w-6 h-[1px] bg-white/10 my-1" />

      {/* Command Palette Trigger */}
      <Tooltip content="Command Palette (Ctrl+K)" position="left">
        <button
          onClick={onOpenCommandPalette}
          className="p-2.5 rounded-xl text-slate-300 hover:text-cyan-400 hover:bg-white/10 transition-colors"
        >
          <Command className="w-4 h-4" />
        </button>
      </Tooltip>

      {/* Privacy Mode Toggle */}
      <Tooltip content={privacyMode ? 'Disable Privacy Blur' : 'Enable Privacy Blur'} position="left">
        <button
          onClick={onTogglePrivacy}
          className={`p-2.5 rounded-xl transition-colors ${
            privacyMode
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-lg shadow-purple-500/20'
              : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
        >
          {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </Tooltip>

      {/* Wallpaper Selector */}
      <Tooltip content="Change Wallpaper" position="left">
        <button
          onClick={onOpenWallpaper}
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Image className="w-4 h-4" />
        </button>
      </Tooltip>

      {/* Import Bookmarks */}
      <Tooltip content="Import Bookmarks" position="left">
        <button
          onClick={onOpenImport}
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Download className="w-4 h-4" />
        </button>
      </Tooltip>

      {/* Trash Drawer */}
      <Tooltip content="Trash Bin" position="left">
        <button
          onClick={onOpenTrash}
          className="relative p-2.5 rounded-xl text-slate-300 hover:text-rose-400 hover:bg-white/10 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          {trashCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
              {trashCount}
            </span>
          )}
        </button>
      </Tooltip>

      <div className="w-6 h-[1px] bg-white/10 my-1" />

      {/* Settings Drawer Trigger */}
      <Tooltip content="Settings" position="left">
        <button
          onClick={onOpenSettings}
          className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </Tooltip>
    </div>
  );
};

export const FloatingToolbar = memo(FloatingToolbarComponent);
