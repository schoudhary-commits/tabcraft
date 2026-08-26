import { Page, Board, Bookmark, Settings, TrashItem } from '../types';

export interface StorageData {
  pages: Page[];
  boards: Board[];
  bookmarks: Bookmark[];
  trash: TrashItem[];
  settings: Settings;
}

export interface StorageAdapter {
  getAllData(): Promise<StorageData>;

  getPages(): Promise<Page[]>;
  savePages(pages: Page[]): Promise<void>;

  getBoards(): Promise<Board[]>;
  saveBoards(boards: Board[]): Promise<void>;

  getBookmarks(): Promise<Bookmark[]>;
  saveBookmarks(bookmarks: Bookmark[]): Promise<void>;

  getTrash(): Promise<TrashItem[]>;
  saveTrash(trash: TrashItem[]): Promise<void>;

  getSettings(): Promise<Settings>;
  saveSettings(settings: Partial<Settings>): Promise<Settings>;

  onChanged(callback: (changes: Record<string, any>) => void): () => void;
}
