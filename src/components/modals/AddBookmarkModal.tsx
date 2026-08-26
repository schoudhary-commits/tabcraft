import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { BookmarkPlus, Globe, Link, FileText, Folder } from 'lucide-react';
import { Board, Page, Bookmark } from '../../types';
import { getFaviconUrl } from '../../services/faviconService';

interface AddBookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: Page[];
  boards: Board[];
  activePageId: string;
  defaultBoardId?: string;
  onSave: (data: { title: string; url: string; description?: string; boardId: string; pageId: string; favicon?: string }) => void;
}

export const AddBookmarkModal: React.FC<AddBookmarkModalProps> = ({
  isOpen,
  onClose,
  pages,
  boards,
  activePageId,
  defaultBoardId,
  onSave,
}) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPageId, setSelectedPageId] = useState(activePageId);
  const [selectedBoardId, setSelectedBoardId] = useState(defaultBoardId || '');
  const [error, setError] = useState('');

  // Sync default board & page
  useEffect(() => {
    setSelectedPageId(activePageId);
    const availableBoards = boards.filter((b) => b.pageId === activePageId);
    if (defaultBoardId) {
      setSelectedBoardId(defaultBoardId);
    } else if (availableBoards.length > 0) {
      setSelectedBoardId(availableBoards[0].id);
    }
  }, [isOpen, activePageId, defaultBoardId, boards]);

  const handleUrlBlur = () => {
    if (!url.trim()) return;
    let formatted = url.trim();
    if (!/^https?:\/\//i.test(formatted)) {
      formatted = `https://${formatted}`;
      setUrl(formatted);
    }

    // Best-effort auto title extraction from domain if empty
    if (!title.trim()) {
      try {
        const domain = new URL(formatted).hostname.replace(/^www\./, '');
        const autoTitle = domain.charAt(0).toUpperCase() + domain.slice(1);
        setTitle(autoTitle);
      } catch {
        // ignore
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a valid URL.');
      return;
    }

    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = `https://${finalUrl}`;
    }

    try {
      new URL(finalUrl);
    } catch {
      setError('Invalid URL format. Example: https://github.com');
      return;
    }

    const targetBoard = boards.find((b) => b.id === selectedBoardId);
    const targetPageId = targetBoard ? targetBoard.pageId : selectedPageId;

    onSave({
      title: title.trim() || finalUrl,
      url: finalUrl,
      description: description.trim(),
      boardId: selectedBoardId,
      pageId: targetPageId,
      favicon: getFaviconUrl(finalUrl),
    });

    // Reset & Close
    setUrl('');
    setTitle('');
    setDescription('');
    onClose();
  };

  const pageBoards = boards.filter((b) => b.pageId === selectedPageId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Bookmark"
      icon={<BookmarkPlus className="w-5 h-5 text-cyan-400" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300">
            {error}
          </div>
        )}

        {/* URL Input */}
        <div>
          <label className="block text-slate-300 mb-1.5 font-semibold">URL *</label>
          <div className="relative">
            <Link className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={handleUrlBlur}
              placeholder="https://example.com"
              className="w-full bg-slate-900/80 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Title Input */}
        <div>
          <label className="block text-slate-300 mb-1.5 font-semibold">Title</label>
          <div className="relative">
            <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. GitHub Repository"
              className="w-full bg-slate-900/80 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-slate-300 mb-1.5 font-semibold">Description (Optional)</label>
          <div className="relative">
            <FileText className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief note or description..."
              className="w-full bg-slate-900/80 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none resize-none"
            />
          </div>
        </div>

        {/* Target Page & Board Selection */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-300 mb-1.5 font-semibold">Page</label>
            <select
              value={selectedPageId}
              onChange={(e) => {
                setSelectedPageId(e.target.value);
                const firstBoard = boards.find((b) => b.pageId === e.target.value);
                if (firstBoard) setSelectedBoardId(firstBoard.id);
              }}
              className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
            >
              {pages.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-300 mb-1.5 font-semibold">Board</label>
            <select
              value={selectedBoardId}
              onChange={(e) => setSelectedBoardId(e.target.value)}
              className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
            >
              {pageBoards.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                  {b.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Modal Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl glass-button text-slate-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-semibold shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-teal-400"
          >
            Save Bookmark
          </button>
        </div>
      </form>
    </Modal>
  );
};
