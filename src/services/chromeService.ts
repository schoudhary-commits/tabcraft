export interface ChromeActiveTab {
  title: string;
  url: string;
  favIconUrl?: string;
}

export async function getActiveTab(): Promise<ChromeActiveTab | null> {
  if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.query) {
    return null;
  }

  return new Promise((resolve) => {
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0] && tabs[0].url) {
          resolve({
            title: tabs[0].title || tabs[0].url,
            url: tabs[0].url,
            favIconUrl: tabs[0].favIconUrl,
          });
        } else {
          resolve(null);
        }
      });
    } catch {
      resolve(null);
    }
  });
}

export async function openIncognito(url: string): Promise<{ success: boolean; error?: string }> {
  if (typeof chrome === 'undefined' || !chrome.windows || !chrome.windows.create) {
    return { success: false, error: 'Incognito opening is unavailable in browser preview.' };
  }

  return new Promise((resolve) => {
    try {
      chrome.windows.create({ url, incognito: true }, (win) => {
        if (chrome.runtime.lastError) {
          resolve({
            success: false,
            error: 'Incognito access is unavailable. Check Chrome extension permissions (Allow in Incognito).',
          });
        } else {
          resolve({ success: true });
        }
      });
    } catch (err: any) {
      resolve({ success: false, error: err?.message || 'Failed to open Incognito window.' });
    }
  });
}

export async function getChromeBookmarksTree(): Promise<chrome.bookmarks.BookmarkTreeNode[] | null> {
  if (typeof chrome === 'undefined' || !chrome.bookmarks || !chrome.bookmarks.getTree) {
    return null;
  }

  return new Promise((resolve) => {
    try {
      chrome.bookmarks.getTree((tree) => {
        if (chrome.runtime.lastError || !tree) {
          resolve(null);
        } else {
          resolve(tree);
        }
      });
    } catch {
      resolve(null);
    }
  });
}
