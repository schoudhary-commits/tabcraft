import React, { useRef, useState } from 'react';
import { Modal } from '../common/Modal';
import { Image, Upload, Check, Sliders } from 'lucide-react';
import { Settings } from '../../types';
import { WALLPAPER_PRESETS } from '../background/WallpaperBackground';

interface WallpaperModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings | null;
  customWallpaperUrl: string | null;
  onUpdateSettings: (settings: Partial<Settings>) => void;
  onUploadWallpaper: (file: File) => void;
}

export const WallpaperModal: React.FC<WallpaperModalProps> = ({
  isOpen,
  onClose,
  settings,
  customWallpaperUrl,
  onUpdateSettings,
  onUploadWallpaper,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeId = settings?.activeWallpaperId || 'purple-neon-anime';
  const blur = settings?.wallpaperBlur ?? 0;
  const dim = settings?.wallpaperDim ?? 10;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        onUploadWallpaper(file);
      }
    }
  };

  const filteredPresets = selectedCategory === 'all'
    ? WALLPAPER_PRESETS
    : WALLPAPER_PRESETS.filter((p) => p.category === selectedCategory);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Wallpaper Collection"
      icon={<Image className="w-5 h-5 text-teal-400" />}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-6 text-xs font-medium">
        {/* Category Filter Tabs */}
        <div className="flex items-center space-x-2 border-b border-white/10 pb-3 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All Wallpapers' },
            { id: 'anime', label: 'Anime' },
            { id: 'dark', label: 'Dark & Minimal' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                  : 'glass-panel text-slate-400 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Wallpaper 16:9 Thumbnail Cards Grid */}
        <div>
          <div className="grid grid-cols-2 gap-3.5 max-h-80 overflow-y-auto no-scrollbar pr-1">
            {filteredPresets.map((preset, idx) => {
              const isSelected = activeId === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => onUpdateSettings({ activeWallpaperId: preset.id })}
                  className={`group relative aspect-video rounded-xl overflow-hidden border transition-all duration-200 shadow-xl ${
                    isSelected
                      ? 'ring-2 ring-cyan-400 border-cyan-400 scale-[1.01]'
                      : 'border-white/10 hover:border-white/30 hover:scale-[1.01]'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-50 transition-opacity" />
                  
                  <span className="absolute bottom-2 left-2.5 right-2.5 text-[11px] font-semibold text-white truncate text-left drop-shadow">
                    {idx + 1}. {preset.name}
                  </span>

                  {isSelected && (
                    <div className="absolute top-2 right-2 p-1 rounded-full bg-cyan-500 text-slate-950 shadow-lg">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Upload Trigger */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl glass-button text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/10 font-semibold"
          >
            <Upload className="w-4 h-4 text-cyan-400" />
            <span>Upload Custom Wallpaper</span>
          </button>

          {customWallpaperUrl && (
            <button
              onClick={() => onUpdateSettings({ activeWallpaperId: 'custom' })}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeId === 'custom'
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
                  : 'glass-panel text-slate-300 hover:text-white'
              }`}
            >
              Use Custom Upload
            </button>
          )}
        </div>

        {/* Sliders for Blur & Dimming */}
        <div className="pt-3 border-t border-white/10 space-y-3">
          <div className="flex items-center space-x-2 text-slate-300 font-semibold">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Glass Backdrop Adjustments</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Wallpaper Blur</span>
                <span className="font-mono text-cyan-400">{blur}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="20"
                value={blur}
                onChange={(e) => onUpdateSettings({ wallpaperBlur: parseInt(e.target.value) })}
                className="w-full accent-cyan-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Dark Overlay Dim</span>
                <span className="font-mono text-cyan-400">{dim}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="70"
                value={dim}
                onChange={(e) => onUpdateSettings({ wallpaperDim: parseInt(e.target.value) })}
                className="w-full accent-cyan-400 bg-slate-900 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
