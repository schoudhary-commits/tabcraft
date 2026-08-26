import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings as SettingsIcon, X, Palette, Layout, Bookmark, Shield, Key, Database, Download, Upload, ExternalLink, Check } from 'lucide-react';
import { Settings, Board, Page, CardSize } from '../../types';
import { validateAndMigrateBackup } from '../../services/migrationService';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings | null;
  pages: Page[];
  boards: Board[];
  onUpdateSettings: (settings: Partial<Settings>) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonData: any) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  settings,
  pages,
  boards,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'layout' | 'bookmarks' | 'quicksave' | 'privacy' | 'data'>('appearance');
  const [backupError, setBackupError] = useState('');
  const [backupSuccess, setBackupSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !settings) return null;

  const handleBackupFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBackupError('');
    setBackupSuccess('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const migration = validateAndMigrateBackup(json);
        if (!migration.valid || !migration.data) {
          setBackupError(migration.error || 'Invalid backup file.');
        } else {
          onImportBackup(migration.data);
          setBackupSuccess('Successfully restored workspace from backup!');
        }
      } catch (err: any) {
        setBackupError(`JSON Parse Error: ${err?.message || 'Corrupt JSON'}`);
      }
    };
    reader.readAsText(file);
  };

  const navItems = [
    { id: 'appearance', label: 'Appearance', icon: <Palette className="w-4 h-4" /> },
    { id: 'layout', label: 'Layout Density', icon: <Layout className="w-4 h-4" /> },
    { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark className="w-4 h-4" /> },
    { id: 'quicksave', label: 'Quick Save & Shortcuts', icon: <Key className="w-4 h-4" /> },
    { id: 'privacy', label: 'Privacy & Incognito', icon: <Shield className="w-4 h-4" /> },
    { id: 'data', label: 'Data & Backup', icon: <Database className="w-4 h-4" /> },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Settings Drawer Container */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-xl h-full glass-panel border-l border-white/10 shadow-2xl z-10 flex flex-col p-6 text-xs font-medium"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <SettingsIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">TabCraft Settings</h3>
                <p className="text-[11px] text-slate-400">Configure your personal visual workspace.</p>
              </div>
            </div>

            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Settings Tabs Bar */}
          <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-3 mb-4 border-b border-white/10 shrink-0">
            {navItems.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-xl whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                    : 'glass-panel text-slate-400 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pr-1">
            {/* 1. APPEARANCE */}
            {activeTab === 'appearance' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-2">Theme Mode</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['dark', 'light', 'system'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => onUpdateSettings({ theme: mode })}
                        className={`p-3 rounded-xl border text-center capitalize transition-all ${
                          settings.theme === mode
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-semibold shadow-md'
                            : 'glass-panel text-slate-400 hover:text-white'
                        }`}
                      >
                        {mode} Mode
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-2">Accent Color</label>
                  <div className="flex items-center space-x-3">
                    {['#06B6D4', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#3B82F6'].map((color) => (
                      <button
                        key={color}
                        onClick={() => onUpdateSettings({ accentColor: color })}
                        className={`w-8 h-8 rounded-full transition-transform ${
                          settings.accentColor === color ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. LAYOUT DENSITY */}
            {activeTab === 'layout' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-2">Grid Columns (Desktop)</label>
                  <div className="grid grid-cols-5 gap-2">
                    {[2, 3, 4, 5, 6].map((cols) => (
                      <button
                        key={cols}
                        onClick={() => onUpdateSettings({ gridColumns: cols })}
                        className={`py-2 rounded-xl border text-center font-mono ${
                          settings.gridColumns === cols
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-semibold'
                            : 'glass-panel text-slate-400'
                        }`}
                      >
                        {cols} Cols
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-2">Card Density Mode</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(['compact', 'normal', 'comfortable'] as const).map((size) => (
                      <button
                        key={size}
                        onClick={() => onUpdateSettings({ cardSize: size as CardSize })}
                        className={`p-3 rounded-xl border capitalize text-center ${
                          settings.cardSize === size
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-semibold'
                            : 'glass-panel text-slate-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. BOOKMARKS */}
            {activeTab === 'bookmarks' && (
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 rounded-xl glass-panel border border-white/10 cursor-pointer">
                  <span className="text-slate-200">Show Bookmark Descriptions</span>
                  <input
                    type="checkbox"
                    checked={settings.showDescriptions}
                    onChange={(e) => onUpdateSettings({ showDescriptions: e.target.checked })}
                    className="accent-cyan-400 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl glass-panel border border-white/10 cursor-pointer">
                  <span className="text-slate-200">Show Website Favicons</span>
                  <input
                    type="checkbox"
                    checked={settings.showFavicons}
                    onChange={(e) => onUpdateSettings({ showFavicons: e.target.checked })}
                    className="accent-cyan-400 w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl glass-panel border border-white/10 cursor-pointer">
                  <span className="text-slate-200">Open Links in New Tab</span>
                  <input
                    type="checkbox"
                    checked={settings.openInNewTab}
                    onChange={(e) => onUpdateSettings({ openInNewTab: e.target.checked })}
                    className="accent-cyan-400 w-4 h-4"
                  />
                </label>
              </div>
            )}

            {/* 4. QUICK SAVE & SHORTCUTS */}
            {activeTab === 'quicksave' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl glass-panel border border-cyan-500/30 bg-cyan-500/5 space-y-2">
                  <div className="flex items-center justify-between text-cyan-300 font-semibold">
                    <span>Global Quick Save Shortcut</span>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 font-mono text-[11px] border border-cyan-500/40">
                      Ctrl + Shift + Y
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Instantly save any open web page directly into TabCraft from your browser without opening the New Tab page.
                  </p>
                  <a
                    href="chrome://extensions/shortcuts"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1.5 text-cyan-400 hover:underline pt-1 text-[11px] font-semibold"
                  >
                    <span>Manage Chrome Shortcuts</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-2">Quick Save Destination</label>
                  <div className="space-y-2">
                    {[
                      { id: 'inbox', label: 'Default Inbox Board', desc: 'Save all links into the central Inbox board for later organizing' },
                      { id: 'selected', label: 'Selected Board', desc: 'Save into a specific designated board' },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        onClick={() => onUpdateSettings({ quickSaveDestination: opt.id as any })}
                        className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                          settings.quickSaveDestination === opt.id
                            ? 'bg-cyan-500/20 text-white border-cyan-500/50'
                            : 'glass-panel text-slate-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="qs-dest"
                          checked={settings.quickSaveDestination === opt.id}
                          readOnly
                          className="accent-cyan-400 mt-0.5"
                        />
                        <div>
                          <div className="font-semibold text-slate-200">{opt.label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{opt.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. PRIVACY */}
            {activeTab === 'privacy' && (
              <div className="space-y-4">
                <label className="flex items-center justify-between p-4 rounded-xl glass-panel border border-white/10 cursor-pointer">
                  <div>
                    <div className="font-semibold text-slate-200">Privacy Blur Mode</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Automatically blur link titles & URLs until hovered</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.privacyMode}
                    onChange={(e) => onUpdateSettings({ privacyMode: e.target.checked })}
                    className="accent-purple-400 w-4 h-4"
                  />
                </label>
              </div>
            )}

            {/* 6. DATA & BACKUP */}
            {activeTab === 'data' && (
              <div className="space-y-4">
                {backupError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
                    {backupError}
                  </div>
                )}
                {backupSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center space-x-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>{backupSuccess}</span>
                  </div>
                )}

                <div className="p-4 rounded-2xl glass-panel border border-white/10 space-y-3">
                  <h4 className="font-semibold text-slate-200">Export TabCraft Backup (JSON v1)</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Download a full versioned backup file containing all your pages, boards, bookmarks, and settings.
                  </p>
                  <button
                    onClick={onExportBackup}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-semibold shadow hover:bg-cyan-400"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Backup File</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl glass-panel border border-white/10 space-y-3">
                  <h4 className="font-semibold text-slate-200">Restore from Backup</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Restore pages, boards, and links from a previously exported TabCraft backup file.
                  </p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".json"
                    onChange={handleBackupFileChange}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl glass-button text-cyan-400 border border-cyan-500/30"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Import Backup JSON</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
