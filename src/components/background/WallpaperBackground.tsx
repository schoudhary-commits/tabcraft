import React from 'react';
import { Settings } from '../../types';

interface WallpaperBackgroundProps {
  settings: Settings | null;
  resolvedWallpaperSrc: string;
}

export interface WallpaperPreset {
  id: string;
  name: string;
  category: 'anime' | 'dark';
  url: string;
}

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  { id: 'purple-neon-anime', name: 'Purple Neon Anime', category: 'anime', url: '/wallpapers/purple-neon-anime.jpg' },
  { id: 'lock-in-chess', name: 'Lock In Chess', category: 'dark', url: '/wallpapers/lock-in-chess.jpg' },
  { id: 'spiderman-splatter', name: 'Spider-Man Splatter', category: 'dark', url: '/wallpapers/spiderman-splatter.jpg' },
  { id: 'cyber-anime-bat', name: 'Cyber Anime Bat', category: 'anime', url: '/wallpapers/cyber-anime-bat.jpg' },
];

export const WallpaperBackground: React.FC<WallpaperBackgroundProps> = ({
  settings,
  resolvedWallpaperSrc,
}) => {
  const blur = settings?.wallpaperBlur ?? 0;
  const dim = settings?.wallpaperDim ?? 10;

  const backgroundStyle: React.CSSProperties = {
    backgroundImage: `url(${resolvedWallpaperSrc})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    filter: blur > 0 ? `blur(${blur}px)` : undefined,
    transform: blur > 0 ? 'scale(1.05)' : 'none',
    transition: 'filter 0.3s ease',
  };

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
      {/* Preloaded Resolved Wallpaper Image Background */}
      <div className="absolute inset-0 w-full h-full" style={backgroundStyle} />

      {/* Customizable Subtle Dimming Overlay */}
      <div
        className="absolute inset-0 bg-black transition-opacity duration-300 pointer-events-none"
        style={{ opacity: dim / 100 }}
      />
    </div>
  );
};
