import { StorageAdapter, StorageData } from './storageAdapter';
import { Page, Board, Bookmark, Settings, TrashItem } from '../types';

const STORAGE_KEYS = {
  PAGES: 'tabcraft_pages',
  BOARDS: 'tabcraft_boards',
  BOOKMARKS: 'tabcraft_bookmarks',
  TRASH: 'tabcraft_trash',
  SETTINGS: 'tabcraft_settings',
};

export class LocalStorageAdapter implements StorageAdapter {
  private listeners: Set<(changes: Record<string, any>) => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key && e.newValue) {
          const change = { [e.key]: JSON.parse(e.newValue) };
          this.listeners.forEach((cb) => cb(change));
        }
      });
    }
  }

  private getItem<T>(key: string, fallback: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      this.listeners.forEach((cb) => cb({ [key]: value }));
    } catch (e) {
      console.error(`Failed to set localStorage key ${key}:`, e);
    }
  }

  public async getAllData(): Promise<StorageData> {
    const pages = this.getItem<Page[]>(STORAGE_KEYS.PAGES, []);
    const boards = this.getItem<Board[]>(STORAGE_KEYS.BOARDS, []);
    const bookmarks = this.getItem<Bookmark[]>(STORAGE_KEYS.BOOKMARKS, []);
    const trash = this.getItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
    const settings = this.getItem<Settings>(STORAGE_KEYS.SETTINGS, null as any);

    return { pages, boards, bookmarks, trash, settings };
  }

  public async getPages(): Promise<Page[]> {
    return this.getItem<Page[]>(STORAGE_KEYS.PAGES, []);
  }

  public async savePages(pages: Page[]): Promise<void> {
    this.setItem(STORAGE_KEYS.PAGES, pages);
  }

  public async getBoards(): Promise<Board[]> {
    return this.getItem<Board[]>(STORAGE_KEYS.BOARDS, []);
  }

  public async saveBoards(boards: Board[]): Promise<void> {
    this.setItem(STORAGE_KEYS.BOARDS, boards);
  }

  public async getBookmarks(): Promise<Bookmark[]> {
    return this.getItem<Bookmark[]>(STORAGE_KEYS.BOOKMARKS, []);
  }

  public async saveBookmarks(bookmarks: Bookmark[]): Promise<void> {
    this.setItem(STORAGE_KEYS.BOOKMARKS, bookmarks);
  }

  public async getTrash(): Promise<TrashItem[]> {
    return this.getItem<TrashItem[]>(STORAGE_KEYS.TRASH, []);
  }

  public async saveTrash(trash: TrashItem[]): Promise<void> {
    this.setItem(STORAGE_KEYS.TRASH, trash);
  }

  public async getSettings(): Promise<Settings> {
    return this.getItem<Settings>(STORAGE_KEYS.SETTINGS, null as any);
  }

  public async saveSettings(settings: Partial<Settings>): Promise<Settings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    this.setItem(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  }

  public onChanged(callback: (changes: Record<string, any>) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}
