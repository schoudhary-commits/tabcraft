import { TabCraftBackup, Page, Board, Bookmark, Settings, TrashItem } from '../types';

export function validateAndMigrateBackup(jsonData: any): {
  valid: boolean;
  data?: {
    pages: Page[];
    boards: Board[];
    bookmarks: Bookmark[];
    settings: Settings;
    trash: TrashItem[];
  };
  error?: string;
} {
  if (!jsonData || typeof jsonData !== 'object') {
    return { valid: false, error: 'Invalid backup file format. Must be a JSON object.' };
  }

  if (jsonData.app !== 'TabCraft') {
    return { valid: false, error: 'Unrecognized backup file. Missing "TabCraft" product signature.' };
  }

  const version = jsonData.version || 1;

  if (version > 1) {
    return { valid: false, error: `Backup file version (${version}) is newer than current supported version (1). Please update TabCraft.` };
  }

  try {
    const pages: Page[] = Array.isArray(jsonData.pages) ? jsonData.pages : [];
    const boards: Board[] = Array.isArray(jsonData.boards) ? jsonData.boards : [];
    const bookmarks: Bookmark[] = Array.isArray(jsonData.bookmarks) ? jsonData.bookmarks : [];
    const settings: Settings = jsonData.settings && typeof jsonData.settings === 'object' ? jsonData.settings : ({} as Settings);
    const trash: TrashItem[] = Array.isArray(jsonData.trash) ? jsonData.trash : [];

    if (pages.length === 0 || boards.length === 0) {
      return { valid: false, error: 'Backup file contains empty or corrupt pages/boards structure.' };
    }

    return {
      valid: true,
      data: {
        pages,
        boards,
        bookmarks,
        settings,
        trash,
      },
    };
  } catch (err: any) {
    return { valid: false, error: `Backup migration failed: ${err?.message || 'Unknown error'}` };
  }
}
