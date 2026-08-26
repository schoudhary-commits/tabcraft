export interface Page {
  id: string;
  title: string;
  icon?: string;
  order: number;
  isDefault?: boolean;
  isDeleted?: boolean;
  deletedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Board {
  id: string;
  pageId: string;
  title: string;
  icon?: string;
  color?: string;
  order: number;
  isInbox?: boolean;
  isDeleted?: boolean;
  deletedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Bookmark {
  id: string;
  boardId: string;
  pageId: string;
  title: string;
  url: string;
  description?: string;
  favicon?: string;
  order: number;
  isFavorite?: boolean;
  isDeleted?: boolean;
  deletedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface TrashItem {
  id: string;
  type: 'bookmark' | 'board' | 'page';
  item: Bookmark | Board | Page;
  deletedAt: number;
  pageTitle?: string;
  boardTitle?: string;
}

export type ThemeMode = 'dark' | 'light' | 'system';
export type QuickSaveDestination = 'inbox' | 'selected' | 'ask';
export type CardSize = 'compact' | 'normal' | 'comfortable';

export interface Wallpaper {
  id: string;
  name: string;
  type: 'builtin' | 'custom' | 'gradient';
  url?: string;
  blobId?: string;
  category: 'dark' | 'light' | 'abstract' | 'minimal';
  gradientCss?: string;
}

export interface Settings {
  theme: ThemeMode;
  accentColor: string; // e.g. '#06B6D4' cyan
  activeWallpaperId: string;
  customWallpaperBlobId?: string;
  wallpaperBlur: number; // 0 to 20 px
  wallpaperDim: number; // 0 to 80 %
  privacyMode: boolean;
  incognitoOpening: boolean;
  compactMode: boolean;
  cardSize: CardSize;
  showDescriptions: boolean;
  showFavicons: boolean;
  openInNewTab: boolean;
  quickSaveDestination: QuickSaveDestination;
  selectedQuickSaveBoardId?: string;
  defaultPageId: string;
  gridColumns: number; // 2, 3, 4, 5, 6
}

export interface TabCraftBackup {
  version: number;
  app: 'TabCraft';
  createdAt: string;
  pages: Page[];
  boards: Board[];
  bookmarks: Bookmark[];
  settings: Settings;
  trash?: TrashItem[];
}

export interface SearchFilter {
  query: string;
  scope: 'all' | 'page' | 'board' | 'bookmarks';
  exactMatch: boolean;
}
