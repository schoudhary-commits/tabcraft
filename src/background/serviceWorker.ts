import { Page, Board, Bookmark, Settings } from '../types';
import { getFaviconUrl } from '../services/faviconService';

const STORAGE_KEYS = {
  PAGES: 'tabcraft_pages',
  BOARDS: 'tabcraft_boards',
  BOOKMARKS: 'tabcraft_bookmarks',
  SETTINGS: 'tabcraft_settings',
};

// Listen for Manifest V3 extension commands (Ctrl+Shift+Y / Cmd+Shift+Y)
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-save') {
    await handleQuickSaveCommand();
  }
});

async function handleQuickSaveCommand() {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tabs || !tabs[0] || !tabs[0].url) {
      return;
    }

    const activeTab = tabs[0];
    const url = activeTab.url;
    // Don't save internal extension or empty pages
    if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url === 'about:blank') {
      return;
    }

    // Get current stored workspace & settings
    const storage = await chrome.storage.local.get([
      STORAGE_KEYS.PAGES,
      STORAGE_KEYS.BOARDS,
      STORAGE_KEYS.BOOKMARKS,
      STORAGE_KEYS.SETTINGS,
    ]);

    let pages: Page[] = storage[STORAGE_KEYS.PAGES] || [];
    let boards: Board[] = storage[STORAGE_KEYS.BOARDS] || [];
    let bookmarks: Bookmark[] = storage[STORAGE_KEYS.BOOKMARKS] || [];
    let settings: Settings = storage[STORAGE_KEYS.SETTINGS] || {};

    if (pages.length === 0) {
      // Emergency default page setup
      const defaultPage: Page = {
        id: 'page-home',
        title: 'Home',
        order: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      pages = [defaultPage];
      await chrome.storage.local.set({ [STORAGE_KEYS.PAGES]: pages });
    }

    const homePageId = pages[0].id;

    // Find or create Inbox board
    let inboxBoard = boards.find((b) => b.isInbox || b.title.toLowerCase() === 'inbox');
    if (!inboxBoard) {
      inboxBoard = {
        id: 'board-inbox',
        pageId: homePageId,
        title: 'Inbox',
        icon: 'Inbox',
        color: '#06B6D4',
        order: 0,
        isInbox: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      boards = [inboxBoard, ...boards];
      await chrome.storage.local.set({ [STORAGE_KEYS.BOARDS]: boards });
    }

    let targetBoardId = inboxBoard.id;
    let targetPageId = inboxBoard.pageId;

    if (settings.quickSaveDestination === 'selected' && settings.selectedQuickSaveBoardId) {
      const customBoard = boards.find((b) => b.id === settings.selectedQuickSaveBoardId);
      if (customBoard) {
        targetBoardId = customBoard.id;
        targetPageId = customBoard.pageId;
      }
    }

    // Create new bookmark item
    const newBookmark: Bookmark = {
      id: 'bm-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      boardId: targetBoardId,
      pageId: targetPageId,
      title: activeTab.title || url,
      url: url,
      favicon: activeTab.favIconUrl || getFaviconUrl(url),
      order: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Re-index orders
    const updatedBookmarks = [newBookmark, ...bookmarks.map((b) => (b.boardId === targetBoardId ? { ...b, order: b.order + 1 } : b))];

    await chrome.storage.local.set({ [STORAGE_KEYS.BOOKMARKS]: updatedBookmarks });

    // Optional notification badge effect
    if (chrome.action && chrome.action.setBadgeText) {
      chrome.action.setBadgeText({ text: '✓' });
      chrome.action.setBadgeBackgroundColor({ color: '#06B6D4' });
      setTimeout(() => {
        chrome.action.setBadgeText({ text: '' });
      }, 2000);
    }
  } catch (err) {
    console.error('Quick save error in background service worker:', err);
  }
}
