import { StorageAdapter } from './storageAdapter';
import { ChromeStorageAdapter } from './chromeStorageAdapter';
import { LocalStorageAdapter } from './localStorageAdapter';
import { Page, Board, Bookmark, Settings, TrashItem } from '../types';
import { getFaviconUrl } from './faviconService';

const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  accentColor: '#06B6D4',
  activeWallpaperId: 'purple-neon-anime',
  wallpaperBlur: 0,
  wallpaperDim: 10,
  privacyMode: false,
  incognitoOpening: false,
  compactMode: false,
  cardSize: 'normal',
  showDescriptions: true,
  showFavicons: true,
  openInNewTab: true,
  quickSaveDestination: 'inbox',
  defaultPageId: 'page-home',
  gridColumns: 3,
};

// Seed Data for First Run
const SEED_PAGES: Page[] = [
  {
    id: 'page-home',
    title: 'Home',
    icon: 'Home',
    order: 0,
    isDefault: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'page-work',
    title: 'Work',
    icon: 'Briefcase',
    order: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'page-dev',
    title: 'Dev & Code',
    icon: 'Code',
    order: 2,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

const SEED_BOARDS: Board[] = [
  {
    id: 'board-inbox',
    pageId: 'page-home',
    title: 'Inbox',
    icon: 'Inbox',
    color: '#06B6D4',
    order: 0,
    isInbox: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'board-ai',
    pageId: 'page-home',
    title: 'AI Tools',
    icon: 'Sparkles',
    color: '#8B5CF6',
    order: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'board-productivity',
    pageId: 'page-home',
    title: 'Productivity',
    icon: 'CheckSquare',
    color: '#10B981',
    order: 2,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'board-cloud',
    pageId: 'page-work',
    title: 'Cloud & Docs',
    icon: 'Folder',
    color: '#F59E0B',
    order: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'board-comms',
    pageId: 'page-work',
    title: 'Team Communication',
    icon: 'MessageSquare',
    color: '#EC4899',
    order: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'board-dev-tools',
    pageId: 'page-dev',
    title: 'Developer Hub',
    icon: 'Terminal',
    color: '#3B82F6',
    order: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

const SEED_BOOKMARKS: Bookmark[] = [
  {
    id: 'bm-1',
    boardId: 'board-ai',
    pageId: 'page-home',
    title: 'ChatGPT',
    url: 'https://chatgpt.com',
    description: 'AI conversational assistant & workspace',
    favicon: getFaviconUrl('https://chatgpt.com'),
    order: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-2',
    boardId: 'board-ai',
    pageId: 'page-home',
    title: 'Claude AI',
    url: 'https://claude.ai',
    description: 'Anthropic next-gen reasoning model',
    favicon: getFaviconUrl('https://claude.ai'),
    order: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-3',
    boardId: 'board-ai',
    pageId: 'page-home',
    title: 'Google Gemini',
    url: 'https://gemini.google.com',
    description: 'Multimodal AI model & workspace',
    favicon: getFaviconUrl('https://gemini.google.com'),
    order: 2,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-4',
    boardId: 'board-productivity',
    pageId: 'page-home',
    title: 'Google Drive',
    url: 'https://drive.google.com',
    description: 'Cloud document storage and collaboration',
    favicon: getFaviconUrl('https://drive.google.com'),
    order: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-5',
    boardId: 'board-productivity',
    pageId: 'page-home',
    title: 'Notion',
    url: 'https://notion.so',
    description: 'All-in-one workspace & wiki',
    favicon: getFaviconUrl('https://notion.so'),
    order: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-6',
    boardId: 'board-productivity',
    pageId: 'page-home',
    title: 'Google Calendar',
    url: 'https://calendar.google.com',
    description: 'Schedule & event planning',
    favicon: getFaviconUrl('https://calendar.google.com'),
    order: 2,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-7',
    boardId: 'board-dev-tools',
    pageId: 'page-dev',
    title: 'GitHub',
    url: 'https://github.com',
    description: 'Code hosting and collaboration platform',
    favicon: getFaviconUrl('https://github.com'),
    order: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-8',
    boardId: 'board-dev-tools',
    pageId: 'page-dev',
    title: 'MDN Web Docs',
    url: 'https://developer.mozilla.org',
    description: 'Web development reference and documentation',
    favicon: getFaviconUrl('https://developer.mozilla.org'),
    order: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-9',
    boardId: 'board-dev-tools',
    pageId: 'page-dev',
    title: 'Stack Overflow',
    url: 'https://stackoverflow.com',
    description: 'Developer Q&A and knowledge community',
    favicon: getFaviconUrl('https://stackoverflow.com'),
    order: 2,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'bm-inbox-1',
    boardId: 'board-inbox',
    pageId: 'page-home',
    title: 'TabCraft Documentation & Guide',
    url: 'https://github.com',
    description: 'Quick saved links appear here automatically via Ctrl+Shift+Y',
    favicon: getFaviconUrl('https://github.com'),
    order: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

class StorageService {
  private adapter: StorageAdapter;

  constructor() {
    const isExtension = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
    this.adapter = isExtension ? new ChromeStorageAdapter() : new LocalStorageAdapter();
  }

  public async initialize(): Promise<{
    pages: Page[];
    boards: Board[];
    bookmarks: Bookmark[];
    settings: Settings;
    trash: TrashItem[];
  }> {
    // Single batched storage read
    const data = await this.adapter.getAllData();
    let { pages, boards, bookmarks, settings, trash } = data;

    // First run seed if empty
    if (!pages || pages.length === 0) {
      pages = SEED_PAGES;
      boards = SEED_BOARDS;
      bookmarks = SEED_BOOKMARKS;
      settings = DEFAULT_SETTINGS;
      trash = [];

      await this.adapter.savePages(pages);
      await this.adapter.saveBoards(boards);
      await this.adapter.saveBookmarks(bookmarks);
      await this.adapter.saveSettings(settings);
      await this.adapter.saveTrash(trash);
    } else {
      settings = { ...DEFAULT_SETTINGS, ...settings };
    }

    return { pages, boards, bookmarks, settings, trash };
  }

  public getAdapter(): StorageAdapter {
    return this.adapter;
  }
}

export const storageService = new StorageService();
