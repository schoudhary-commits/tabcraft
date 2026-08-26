import { StorageAdapter, StorageData } from './storageAdapter';
import { Page, Board, Bookmark, Settings, TrashItem } from '../types';

const STORAGE_KEYS = {
  PAGES: 'tabcraft_pages',
  BOARDS: 'tabcraft_boards',
  BOOKMARKS: 'tabcraft_bookmarks',
  TRASH: 'tabcraft_trash',
  SETTINGS: 'tabcraft_settings',
};

export class ChromeStorageAdapter implements StorageAdapter {
  public async getAllData(): Promise<StorageData> {
    return new Promise((resolve) => {
      chrome.storage.local.get(
        [STORAGE_KEYS.PAGES, STORAGE_KEYS.BOARDS, STORAGE_KEYS.BOOKMARKS, STORAGE_KEYS.TRASH, STORAGE_KEYS.SETTINGS],
        (localRes) => {
          chrome.storage.sync.get([STORAGE_KEYS.SETTINGS], (syncRes) => {
            const pages: Page[] = localRes[STORAGE_KEYS.PAGES] || [];
            const boards: Board[] = localRes[STORAGE_KEYS.BOARDS] || [];
            const bookmarks: Bookmark[] = localRes[STORAGE_KEYS.BOOKMARKS] || [];
            const trash: TrashItem[] = localRes[STORAGE_KEYS.TRASH] || [];
            const settings: Settings = syncRes[STORAGE_KEYS.SETTINGS] || localRes[STORAGE_KEYS.SETTINGS] || ({} as Settings);

            resolve({ pages, boards, bookmarks, trash, settings });
          });
        }
      );
    });
  }

  public async getPages(): Promise<Page[]> {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.PAGES], (res) => {
        resolve(res[STORAGE_KEYS.PAGES] || []);
      });
    });
  }

  public async savePages(pages: Page[]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEYS.PAGES]: pages }, resolve);
    });
  }

  public async getBoards(): Promise<Board[]> {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.BOARDS], (res) => {
        resolve(res[STORAGE_KEYS.BOARDS] || []);
      });
    });
  }

  public async saveBoards(boards: Board[]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEYS.BOARDS]: boards }, resolve);
    });
  }

  public async getBookmarks(): Promise<Bookmark[]> {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.BOOKMARKS], (res) => {
        resolve(res[STORAGE_KEYS.BOOKMARKS] || []);
      });
    });
  }

  public async saveBookmarks(bookmarks: Bookmark[]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEYS.BOOKMARKS]: bookmarks }, resolve);
    });
  }

  public async getTrash(): Promise<TrashItem[]> {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.TRASH], (res) => {
        resolve(res[STORAGE_KEYS.TRASH] || []);
      });
    });
  }

  public async saveTrash(trash: TrashItem[]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEYS.TRASH]: trash }, resolve);
    });
  }

  public async getSettings(): Promise<Settings> {
    return new Promise((resolve) => {
      chrome.storage.sync.get([STORAGE_KEYS.SETTINGS], (syncRes) => {
        if (syncRes[STORAGE_KEYS.SETTINGS]) {
          resolve(syncRes[STORAGE_KEYS.SETTINGS] as Settings);
        } else {
          chrome.storage.local.get([STORAGE_KEYS.SETTINGS], (localRes) => {
            resolve(localRes[STORAGE_KEYS.SETTINGS] as Settings);
          });
        }
      });
    });
  }

  public async saveSettings(settings: Partial<Settings>): Promise<Settings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    return new Promise((resolve) => {
      chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: updated }, () => {
        chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: updated }, () => {
          resolve(updated);
        });
      });
    });
  }

  public onChanged(callback: (changes: Record<string, any>) => void): () => void {
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }, areaName: string) => {
      if (areaName === 'local' || areaName === 'sync') {
        const formatted: Record<string, any> = {};
        for (const [key, value] of Object.entries(changes)) {
          formatted[key] = value.newValue;
        }
        callback(formatted);
      }
    };

    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }
}
