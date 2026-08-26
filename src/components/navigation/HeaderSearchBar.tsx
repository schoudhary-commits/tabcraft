import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Filter, Sparkles, ExternalLink, ArrowRight } from 'lucide-react';
import { Bookmark, Board, Page, SearchFilter } from '../../types';

interface HeaderSearchBarProps {
  filter: SearchFilter;
  onFilterChange: (filter: SearchFilter) => void;
  bookmarks: Bookmark[];
  boards: Board[];
  pages: Page[];
  onOpenCommandPalette: () => void;
  privacyMode?: boolean;
}

export const HeaderSearchBar: React.FC<HeaderSearchBarProps> = ({
  filter,
  onFilterChange,
  bookmarks,
  boards,
  pages,
  onOpenCommandPalette,
  privacyMode,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);

  // Compute live search results when query present
  const query = filter.query.trim().toLowerCase();

  const matchedBookmarks = query
    ? bookmarks.filter((bm) => {
        if (filter.scope === 'page' && bm.pageId !== pages[0]?.id) return false;
        const target = `${bm.title} ${bm.url} ${bm.description || ''}`.toLowerCase();
        return filter.exactMatch ? target.includes(query) : target.includes(query);
      })
    : [];

  const matchedBoards = query
    ? boards.filter((b) => b.title.toLowerCase().includes(query))
    : [];

  const totalResults = matchedBookmarks.length + matchedBoards.length;

  useEffect(() => {
    setSelectedIndex(-1);
  }, [query]);

  // Keyboard navigation inside search dropdown
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!query) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < totalResults - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : totalResults - 1));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      if (selectedIndex < matchedBookmarks.length) {
        window.open(matchedBookmarks[selectedIndex].url, '_blank');
      }
    } else if (e.key === 'Escape') {
      onFilterChange({ ...filter, query: '' });
    }
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl mx-auto my-3">
      {/* Search Input Bar */}
      <div
        className={`relative flex items-center glass-panel rounded-2xl transition-all duration-200 ${
          isFocused
            ? 'border-cyan-500/50 shadow-2xl shadow-cyan-500/10 ring-2 ring-cyan-500/20'
            : 'hover:border-white/20'
        }`}
      >
        <div className="pl-4 pr-2 text-slate-400">
          <Search className="w-4 h-4 text-cyan-400" />
        </div>

        <input
          type="text"
          value={filter.query}
          onChange={(e) => onFilterChange({ ...filter, query: e.target.value })}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder="Search bookmarks, URLs, boards, pages..."
          className="w-full bg-transparent py-3 pr-3 text-sm text-white placeholder-slate-400 focus:outline-none"
        />

        {/* Clear / Command Palette trigger */}
        <div className="flex items-center space-x-2 pr-3 shrink-0">
          {filter.query ? (
            <button
              onClick={() => onFilterChange({ ...filter, query: '' })}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onOpenCommandPalette}
              className="hidden sm:flex items-center space-x-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10 transition-colors"
            >
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Ctrl K</span>
            </button>
          )}
        </div>
      </div>

      {/* Instant Autocomplete Results Dropdown */}
      {isFocused && query && (
        <div className="absolute top-full left-0 right-0 mt-2 glass-panel rounded-2xl p-2 shadow-2xl border border-white/10 z-40 max-h-96 overflow-y-auto no-scrollbar animate-scale-up">
          {/* Scope Filters */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 mb-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Search Scope</span>
            <div className="flex items-center space-x-1">
              {(['all', 'bookmarks', 'board'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => onFilterChange({ ...filter, scope: s })}
                  className={`px-2 py-0.5 rounded-md capitalize text-[11px] transition-colors ${
                    filter.scope === s ? 'bg-cyan-500/20 text-cyan-300 font-semibold' : 'hover:bg-white/5'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {totalResults === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No matching bookmarks or boards found for &ldquo;{filter.query}&rdquo;
            </div>
          ) : (
            <div className="space-y-1">
              {matchedBookmarks.map((bm, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <a
                    key={bm.id}
                    href={bm.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex items-center justify-between p-2.5 rounded-xl transition-colors ${
                      isSelected ? 'bg-cyan-500/20 border border-cyan-500/30' : 'hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      {bm.favicon ? (
                        <img src={bm.favicon} alt="" className="w-5 h-5 rounded shrink-0 object-contain" />
                      ) : (
                        <div className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-[10px] font-bold text-cyan-400">
                          {bm.title.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className={`text-xs font-semibold text-white truncate ${privacyMode ? 'privacy-blur' : ''}`}>
                          {bm.title}
                        </div>
                        <div className={`text-[11px] text-slate-400 truncate ${privacyMode ? 'privacy-blur' : ''}`}>
                          {bm.url}
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
