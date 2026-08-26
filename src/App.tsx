import React, { useState, lazy, Suspense } from 'react';
import { useTabCraftStore } from './store/tabCraftStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { WallpaperBackground } from './components/background/WallpaperBackground';
import { TopNavigation } from './components/navigation/TopNavigation';
import { BoardGrid } from './components/workspace/BoardGrid';
import { FloatingToolbar } from './components/toolbar/FloatingToolbar';
import { ToastContainer } from './components/feedback/ToastContainer';
import { openIncognito } from './services/chromeService';
import { TabCraftBackup } from './types';

// Code-split non-critical modals with React.lazy to minimize initial New Tab bundle size
const CommandPalette = lazy(() =>
  import('./components/modals/CommandPalette').then((module) => ({ default: module.CommandPalette }))
);
const AddBookmarkModal = lazy(() =>
  import('./components/modals/AddBookmarkModal').then((module) => ({ default: module.AddBookmarkModal }))
);
const AddBoardModal = lazy(() =>
  import('./components/modals/AddBoardModal').then((module) => ({ default: module.AddBoardModal }))
);
const AddPageModal = lazy(() =>
  import('./components/modals/AddPageModal').then((module) => ({ default: module.AddPageModal }))
);
const WallpaperModal = lazy(() =>
  import('./components/modals/WallpaperModal').then((module) => ({ default: module.WallpaperModal }))
);
const ImportModal = lazy(() =>
  import('./components/modals/ImportModal').then((module) => ({ default: module.ImportModal }))
);
const TrashDrawer = lazy(() =>
  import('./components/modals/TrashDrawer').then((module) => ({ default: module.TrashDrawer }))
);
const SettingsDrawer = lazy(() =>
  import('./components/modals/SettingsDrawer').then((module) => ({ default: module.SettingsDrawer }))
);

export function App() {
  const store = useTabCraftStore();

  // Modal Open States
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isAddBookmarkOpen, setIsAddBookmarkOpen] = useState(false);
  const [isAddBoardOpen, setIsAddBoardOpen] = useState(false);
  const [isAddPageOpen, setIsAddPageOpen] = useState(false);
  const [isWallpaperOpen, setIsWallpaperOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [activeBoardForNewBookmark, setActiveBoardForNewBookmark] = useState<string | undefined>(undefined);

  // Local UI Keyboard Shortcuts (Ctrl+K, Escape)
  useKeyboardShortcuts({
    onOpenCommandPalette: () => setIsCommandPaletteOpen(true),
    onEscape: () => {
      setIsCommandPaletteOpen(false);
      setIsAddBookmarkOpen(false);
      setIsAddBoardOpen(false);
      setIsAddPageOpen(false);
      setIsWallpaperOpen(false);
      setIsImportOpen(false);
      setIsTrashOpen(false);
      setIsSettingsOpen(false);
    },
  });

  // Handle Incognito Link Opening
  const handleOpenIncognito = async (url: string) => {
    const res = await openIncognito(url);
    if (!res.success) {
      store.addToast({
        message: res.error || 'Incognito mode unavailable.',
        type: 'warning',
      });
    }
  };

  // Export JSON Backup
  const handleExportBackup = () => {
    const backup: TabCraftBackup = {
      version: 1,
      app: 'TabCraft',
      createdAt: new Date().toISOString(),
      pages: store.pages,
      boards: store.boards,
      bookmarks: store.bookmarks,
      settings: store.settings!,
      trash: store.trash,
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tabcraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    store.addToast({ message: 'Exported TabCraft JSON backup', type: 'success' });
  };

  // Import JSON Backup
  const handleImportBackup = async (data: any) => {
    if (data.pages) await store.reorderPages(data.pages);
    store.addToast({ message: 'Restored workspace from backup', type: 'success' });
    store.reloadData();
  };

  // Import Bookmarks Batch
  const handleImportBookmarksBatch = (imported: { title: string; url: string; description?: string }[]) => {
    const targetBoard = store.activePageBoards[0] || store.boards[0];
    if (!targetBoard) return;

    imported.forEach((item) => {
      store.addBookmark({
        title: item.title,
        url: item.url,
        description: item.description,
        boardId: targetBoard.id,
        pageId: targetBoard.pageId,
      });
    });

    store.addToast({ message: `Imported ${imported.length} bookmarks into "${targetBoard.title}"`, type: 'success' });
  };

  // Boot guard: Render clean dark neutral shell while preloading active wallpaper
  if (!store.isAppReady) {
    return <div className="fixed inset-0 bg-[#080C14] z-50" />;
  }

  return (
    <div className="relative min-h-screen text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">
      {/* Dynamic Background Engine */}
      <WallpaperBackground
        settings={store.settings}
        resolvedWallpaperSrc={store.resolvedWallpaperSrc}
      />

      {/* Main Foreground Interface */}
      <div className="relative z-10 flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Header Page Navigation */}
        <div className="flex items-center justify-between mb-4">
          <TopNavigation
            pages={store.pages}
            activePageId={store.activePageId}
            onSelectPage={store.setActivePageId}
            onAddPage={() => setIsAddPageOpen(true)}
            onRenamePage={store.renamePage}
            onDeletePage={store.deletePage}
          />
        </div>

        {/* Workspace Masonry Board Grid */}
        <main className="flex-1">
          <BoardGrid
            activePage={store.activePage}
            boards={store.activePageBoards}
            bookmarks={store.bookmarks}
            privacyMode={store.settings?.privacyMode}
            compactMode={store.settings?.compactMode}
            gridColumns={store.settings?.gridColumns}
            showDescriptions={store.settings?.showDescriptions}
            showFavicons={store.settings?.showFavicons}
            openInNewTab={store.settings?.openInNewTab}
            onAddBookmark={(bId) => {
              setActiveBoardForNewBookmark(bId);
              setIsAddBookmarkOpen(true);
            }}
            onEditBookmark={(bm) => {
              const newTitle = prompt('Edit Title:', bm.title);
              const newUrl = prompt('Edit URL:', bm.url);
              if (newTitle && newUrl) {
                store.editBookmark(bm.id, { title: newTitle, url: newUrl });
              }
            }}
            onDeleteBookmark={store.deleteBookmark}
            onOpenIncognito={handleOpenIncognito}
            onAddBoard={() => setIsAddBoardOpen(true)}
            onRenameBoard={(bId) => {
              const b = store.boards.find((board) => board.id === bId);
              const newTitle = prompt('Rename Board:', b?.title);
              if (newTitle && newTitle.trim()) {
                store.renameBoard(bId, newTitle.trim());
              }
            }}
            onDeleteBoard={(bId) => store.deleteBoard(bId, 'trash')}
            onReorderBoards={store.reorderBoards}
            onMoveBookmark={store.moveBookmark}
            onReorderBookmarksInBoard={store.reorderBookmarksInBoard}
            onImportModalOpen={() => setIsImportOpen(true)}
          />
        </main>
      </div>

      {/* Floating Action Bar */}
      <FloatingToolbar
        privacyMode={store.settings?.privacyMode ?? false}
        onTogglePrivacy={store.togglePrivacyMode}
        onOpenAddBookmark={() => {
          setActiveBoardForNewBookmark(undefined);
          setIsAddBookmarkOpen(true);
        }}
        onOpenWallpaper={() => setIsWallpaperOpen(true)}
        onOpenImport={() => setIsImportOpen(true)}
        onOpenTrash={() => setIsTrashOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        trashCount={store.trash.length}
      />

      {/* Lazy-Loaded Modals & Drawers */}
      <Suspense fallback={null}>
        {isCommandPaletteOpen && (
          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            pages={store.pages}
            boards={store.boards}
            onSelectPage={store.setActivePageId}
            onOpenAddBookmark={() => setIsAddBookmarkOpen(true)}
            onOpenAddBoard={() => setIsAddBoardOpen(true)}
            onOpenAddPage={() => setIsAddPageOpen(true)}
            onTogglePrivacy={store.togglePrivacyMode}
            onOpenWallpaper={() => setIsWallpaperOpen(true)}
            onOpenImport={() => setIsImportOpen(true)}
            onOpenTrash={() => setIsTrashOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        )}

        {isAddBookmarkOpen && (
          <AddBookmarkModal
            isOpen={isAddBookmarkOpen}
            onClose={() => setIsAddBookmarkOpen(false)}
            pages={store.pages}
            boards={store.boards}
            activePageId={store.activePageId}
            defaultBoardId={activeBoardForNewBookmark}
            onSave={store.addBookmark}
          />
        )}

        {isAddBoardOpen && (
          <AddBoardModal
            isOpen={isAddBoardOpen}
            onClose={() => setIsAddBoardOpen(false)}
            pages={store.pages}
            activePageId={store.activePageId}
            onSave={store.createBoard}
          />
        )}

        {isAddPageOpen && (
          <AddPageModal
            isOpen={isAddPageOpen}
            onClose={() => setIsAddPageOpen(false)}
            onSave={store.createPage}
          />
        )}

        {isWallpaperOpen && (
          <WallpaperModal
            isOpen={isWallpaperOpen}
            onClose={() => setIsWallpaperOpen(false)}
            settings={store.settings}
            customWallpaperUrl={store.customWallpaperUrl}
            onUpdateSettings={store.updateSettings}
            onUploadWallpaper={store.uploadCustomWallpaper}
          />
        )}

        {isImportOpen && (
          <ImportModal
            isOpen={isImportOpen}
            onClose={() => setIsImportOpen(false)}
            onImportBookmarks={handleImportBookmarksBatch}
          />
        )}

        {isTrashOpen && (
          <TrashDrawer
            isOpen={isTrashOpen}
            onClose={() => setIsTrashOpen(false)}
            trash={store.trash}
            onRestore={store.restoreTrash}
            onEmptyTrash={store.emptyTrash}
          />
        )}

        {isSettingsOpen && (
          <SettingsDrawer
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            settings={store.settings}
            pages={store.pages}
            boards={store.boards}
            onUpdateSettings={store.updateSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        )}
      </Suspense>

      {/* Toast Feedback Notification Container */}
      <ToastContainer toasts={store.toasts} onRemove={store.removeToast} />
    </div>
  );
}
