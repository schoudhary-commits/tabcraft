import { useState, useEffect, useCallback } from 'react';
import { Page, Board, Bookmark, Settings, TrashItem, SearchFilter } from '../types';
import { storageService } from '../services/storageService';
import { wallpaperStorage } from '../services/wallpaperStorage';
import { WALLPAPER_PRESETS } from '../components/background/WallpaperBackground';

export interface ToastNotification {
  id: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

export function useTabCraftStore() {
  const [loading, setLoading] = useState(true);
  const [isAppReady, setIsAppReady] = useState(false);
  const [pages, setPages] = useState<Page[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [trash, setTrash] = useState<TrashItem[]>([]);
  const [activePageId, setActivePageId] = useState<string>('');
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string | null>(null);
  const [resolvedWallpaperSrc, setResolvedWallpaperSrc] = useState<string>('/wallpapers/purple-neon-anime.jpg');
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [searchFilter, setSearchFilter] = useState<SearchFilter>({
    query: '',
    scope: 'all',
    exactMatch: false,
  });

  const adapter = storageService.getAdapter();

  // Toast notification dispatcher
  const addToast = useCallback((toast: Omit<ToastNotification, 'id'>) => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const newToast: ToastNotification = { id, ...toast };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.duration || 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Synchronous wallpaper preloading & data hydration
  const reloadData = useCallback(async () => {
    const data = await storageService.initialize();
    setPages(data.pages);
    setBoards(data.boards);
    setBookmarks(data.bookmarks);
    setSettings(data.settings);
    setTrash(data.trash);

    // Set initial active page
    if (!activePageId) {
      const def = data.pages.find((p) => p.isDefault) || data.pages[0];
      if (def) setActivePageId(def.id);
    }

    // Resolve target wallpaper URL
    let targetSrc = '/wallpapers/purple-neon-anime.jpg';
    const activeId = data.settings.activeWallpaperId || 'purple-neon-anime';

    if (activeId === 'custom' && data.settings.customWallpaperBlobId) {
      const url = await wallpaperStorage.getWallpaper(data.settings.customWallpaperBlobId);
      if (url) {
        targetSrc = url;
        setCustomWallpaperUrl((prev) => {
          if (prev && prev !== url) URL.revokeObjectURL(prev);
          return url;
        });
      }
    } else {
      const preset = WALLPAPER_PRESETS.find((p) => p.id === activeId);
      if (preset) {
        targetSrc = preset.url;
      }
      setCustomWallpaperUrl(null);
    }

    setResolvedWallpaperSrc(targetSrc);

    // Preload target wallpaper image in browser memory before revealing UI
    const img = new Image();
    img.src = targetSrc;

    const finalizeReady = () => {
      setLoading(false);
      setIsAppReady(true);
    };

    if (img.complete) {
      finalizeReady();
    } else {
      img.onload = finalizeReady;
      img.onerror = finalizeReady;
    }
  }, [activePageId]);

  // Reactive storage sync listener (chrome.storage.onChanged)
  useEffect(() => {
    reloadData();

    const unsubscribe = adapter.onChanged(() => {
      reloadData();
    });

    return () => unsubscribe();
  }, [adapter, reloadData]);

  // Page Operations
  const createPage = async (title: string, icon = 'Folder') => {
    const newPage: Page = {
      id: 'page-' + Date.now(),
      title,
      icon,
      order: pages.length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [...pages, newPage];
    setPages(updated);
    await adapter.savePages(updated);
    setActivePageId(newPage.id);
    addToast({ message: `Created page "${title}"`, type: 'success' });
  };

  const renamePage = async (pageId: string, title: string) => {
    const updated = pages.map((p) => (p.id === pageId ? { ...p, title, updatedAt: Date.now() } : p));
    setPages(updated);
    await adapter.savePages(updated);
  };

  const deletePage = async (pageId: string) => {
    const pageToDelete = pages.find((p) => p.id === pageId);
    if (!pageToDelete) return;

    if (pages.length <= 1) {
      addToast({ message: 'Cannot delete the only remaining page.', type: 'warning' });
      return;
    }

    const updatedPages = pages.filter((p) => p.id !== pageId);
    const boardsInPage = boards.filter((b) => b.pageId === pageId);
    const boardIds = new Set(boardsInPage.map((b) => b.id));
    const bookmarksInPage = bookmarks.filter((bm) => boardIds.has(bm.boardId));

    const updatedBoards = boards.filter((b) => b.pageId !== pageId);
    const updatedBookmarks = bookmarks.filter((bm) => !boardIds.has(bm.boardId));

    const newTrashItem: TrashItem = {
      id: 'trash-' + Date.now(),
      type: 'page',
      item: pageToDelete,
      deletedAt: Date.now(),
    };

    const updatedTrash = [newTrashItem, ...trash];

    setPages(updatedPages);
    setBoards(updatedBoards);
    setBookmarks(updatedBookmarks);
    setTrash(updatedTrash);

    await adapter.savePages(updatedPages);
    await adapter.saveBoards(updatedBoards);
    await adapter.saveBookmarks(updatedBookmarks);
    await adapter.saveTrash(updatedTrash);

    if (activePageId === pageId) {
      setActivePageId(updatedPages[0].id);
    }

    addToast({
      message: `Moved page "${pageToDelete.title}" to Trash`,
      type: 'info',
      actionLabel: 'Undo',
      onAction: () => restoreTrash(newTrashItem.id),
    });
  };

  const reorderPages = async (reorderedPages: Page[]) => {
    const updated = reorderedPages.map((p, idx) => ({ ...p, order: idx }));
    setPages(updated);
    await adapter.savePages(updated);
  };

  // Board Operations
  const createBoard = async (pageId: string, title: string, color = '#06B6D4', icon = 'Folder') => {
    const newBoard: Board = {
      id: 'board-' + Date.now(),
      pageId,
      title,
      color,
      icon,
      order: boards.filter((b) => b.pageId === pageId).length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [...boards, newBoard];
    setBoards(updated);
    await adapter.saveBoards(updated);
    addToast({ message: `Created board "${title}"`, type: 'success' });
  };

  const renameBoard = async (boardId: string, title: string, color?: string) => {
    const updated = boards.map((b) => (b.id === boardId ? { ...b, title, color: color || b.color, updatedAt: Date.now() } : b));
    setBoards(updated);
    await adapter.saveBoards(updated);
  };

  const deleteBoard = async (boardId: string, action: 'trash' | 'move', targetBoardId?: string) => {
    const boardToDelete = boards.find((b) => b.id === boardId);
    if (!boardToDelete) return;

    if (action === 'move' && targetBoardId) {
      const targetBoard = boards.find((b) => b.id === targetBoardId);
      if (targetBoard) {
        const movedBookmarks = bookmarks.map((bm) => (bm.boardId === boardId ? { ...bm, boardId: targetBoard.id, pageId: targetBoard.pageId } : bm));
        const updatedBoards = boards.filter((b) => b.id !== boardId);

        setBoards(updatedBoards);
        setBookmarks(movedBookmarks);
        await adapter.saveBoards(updatedBoards);
        await adapter.saveBookmarks(movedBookmarks);
        addToast({ message: `Deleted board "${boardToDelete.title}" and moved bookmarks to "${targetBoard.title}"`, type: 'info' });
        return;
      }
    }

    const updatedBoards = boards.filter((b) => b.id !== boardId);
    const updatedBookmarks = bookmarks.filter((bm) => bm.boardId !== boardId);

    const newTrashItem: TrashItem = {
      id: 'trash-' + Date.now(),
      type: 'board',
      item: boardToDelete,
      deletedAt: Date.now(),
      pageTitle: pages.find((p) => p.id === boardToDelete.pageId)?.title,
    };

    const updatedTrash = [newTrashItem, ...trash];

    setBoards(updatedBoards);
    setBookmarks(updatedBookmarks);
    setTrash(updatedTrash);

    await adapter.saveBoards(updatedBoards);
    await adapter.saveBookmarks(updatedBookmarks);
    await adapter.saveTrash(updatedTrash);

    addToast({
      message: `Moved board "${boardToDelete.title}" to Trash`,
      type: 'info',
      actionLabel: 'Undo',
      onAction: () => restoreTrash(newTrashItem.id),
    });
  };

  const reorderBoards = async (pageId: string, reorderedBoards: Board[]) => {
    const pageBoardIds = new Set(reorderedBoards.map((b) => b.id));
    const otherBoards = boards.filter((b) => !pageBoardIds.has(b.id));

    const updatedPageBoards = reorderedBoards.map((b, idx) => ({ ...b, order: idx }));
    const updated = [...otherBoards, ...updatedPageBoards];

    setBoards(updated);
    await adapter.saveBoards(updated);
  };

  // Bookmark Operations
  const addBookmark = async (data: { title: string; url: string; description?: string; boardId: string; pageId: string; favicon?: string }) => {
    const boardBookmarks = bookmarks.filter((bm) => bm.boardId === data.boardId);
    const newBm: Bookmark = {
      id: 'bm-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      ...data,
      order: boardBookmarks.length,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updated = [newBm, ...bookmarks];
    setBookmarks(updated);
    await adapter.saveBookmarks(updated);
    addToast({ message: `Saved bookmark "${data.title}"`, type: 'success' });
  };

  const editBookmark = async (id: string, updates: Partial<Bookmark>) => {
    const updated = bookmarks.map((bm) => (bm.id === id ? { ...bm, ...updates, updatedAt: Date.now() } : bm));
    setBookmarks(updated);
    await adapter.saveBookmarks(updated);
    addToast({ message: 'Bookmark updated', type: 'info' });
  };

  const deleteBookmark = async (id: string) => {
    const bmToDelete = bookmarks.find((bm) => bm.id === id);
    if (!bmToDelete) return;

    const updatedBookmarks = bookmarks.filter((bm) => bm.id !== id);
    const parentBoard = boards.find((b) => b.id === bmToDelete.boardId);

    const newTrashItem: TrashItem = {
      id: 'trash-' + Date.now(),
      type: 'bookmark',
      item: bmToDelete,
      deletedAt: Date.now(),
      boardTitle: parentBoard?.title,
    };

    const updatedTrash = [newTrashItem, ...trash];

    setBookmarks(updatedBookmarks);
    setTrash(updatedTrash);

    await adapter.saveBookmarks(updatedBookmarks);
    await adapter.saveTrash(updatedTrash);

    addToast({
      message: `Moved "${bmToDelete.title}" to Trash`,
      type: 'info',
      actionLabel: 'Undo',
      onAction: () => restoreTrash(newTrashItem.id),
    });
  };

  const moveBookmark = async (bookmarkId: string, targetBoardId: string, newOrder?: number) => {
    const targetBoard = boards.find((b) => b.id === targetBoardId);
    if (!targetBoard) return;

    const updated = bookmarks.map((bm) => {
      if (bm.id === bookmarkId) {
        return {
          ...bm,
          boardId: targetBoard.id,
          pageId: targetBoard.pageId,
          order: newOrder !== undefined ? newOrder : bm.order,
          updatedAt: Date.now(),
        };
      }
      return bm;
    });

    setBookmarks(updated);
    await adapter.saveBookmarks(updated);
  };

  const reorderBookmarksInBoard = async (boardId: string, reorderedBookmarks: Bookmark[]) => {
    const otherBookmarks = bookmarks.filter((bm) => bm.boardId !== boardId);
    const updatedBoardBookmarks = reorderedBookmarks.map((bm, idx) => ({ ...bm, order: idx }));
    const updated = [...otherBookmarks, ...updatedBoardBookmarks];

    setBookmarks(updated);
    await adapter.saveBookmarks(updated);
  };

  // Trash Operations
  const restoreTrash = async (trashId: string) => {
    const itemToRestore = trash.find((t) => t.id === trashId);
    if (!itemToRestore) return;

    const updatedTrash = trash.filter((t) => t.id !== trashId);

    if (itemToRestore.type === 'bookmark') {
      const restoredBm = itemToRestore.item as Bookmark;
      const boardExists = boards.some((b) => b.id === restoredBm.boardId);
      if (!boardExists && boards.length > 0) {
        restoredBm.boardId = boards[0].id;
        restoredBm.pageId = boards[0].pageId;
      }
      const updatedBm = [restoredBm, ...bookmarks];
      setBookmarks(updatedBm);
      await adapter.saveBookmarks(updatedBm);
    } else if (itemToRestore.type === 'board') {
      const restoredBoard = itemToRestore.item as Board;
      const updatedB = [...boards, restoredBoard];
      setBoards(updatedB);
      await adapter.saveBoards(updatedB);
    } else if (itemToRestore.type === 'page') {
      const restoredPage = itemToRestore.item as Page;
      const updatedP = [...pages, restoredPage];
      setPages(updatedP);
      await adapter.savePages(updatedP);
    }

    setTrash(updatedTrash);
    await adapter.saveTrash(updatedTrash);
    addToast({ message: 'Restored item from Trash', type: 'success' });
  };

  const emptyTrash = async () => {
    setTrash([]);
    await adapter.saveTrash([]);
    addToast({ message: 'Trash emptied', type: 'info' });
  };

  // Settings & Customization Operations
  const updateSettings = async (newSettings: Partial<Settings>) => {
    if (!settings) return;
    const updated = await adapter.saveSettings(newSettings);
    setSettings(updated);
    await reloadData();
  };

  const uploadCustomWallpaper = async (file: File) => {
    const blobId = 'wp-' + Date.now();
    await wallpaperStorage.saveWallpaper(blobId, file);
    await updateSettings({
      activeWallpaperId: 'custom',
      customWallpaperBlobId: blobId,
    });
    addToast({ message: 'Custom wallpaper applied', type: 'success' });
  };

  const togglePrivacyMode = async () => {
    if (!settings) return;
    const nextState = !settings.privacyMode;
    await updateSettings({ privacyMode: nextState });
    addToast({ message: nextState ? 'Privacy Mode Enabled (Blurred)' : 'Privacy Mode Disabled', type: 'info' });
  };

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  const activePageBoards = boards
    .filter((b) => b.pageId === activePageId)
    .sort((a, b) => a.order - b.order);

  return {
    loading,
    isAppReady,
    pages,
    boards,
    bookmarks,
    settings,
    trash,
    activePageId,
    activePage,
    activePageBoards,
    customWallpaperUrl,
    resolvedWallpaperSrc,
    toasts,
    searchFilter,
    setActivePageId,
    setSearchFilter,
    createPage,
    renamePage,
    deletePage,
    reorderPages,
    createBoard,
    renameBoard,
    deleteBoard,
    reorderBoards,
    addBookmark,
    editBookmark,
    deleteBookmark,
    moveBookmark,
    reorderBookmarksInBoard,
    restoreTrash,
    emptyTrash,
    updateSettings,
    uploadCustomWallpaper,
    togglePrivacyMode,
    addToast,
    removeToast,
    reloadData,
  };
}
