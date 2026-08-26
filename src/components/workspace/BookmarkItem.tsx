import React, { useState, memo } from 'react';
import { Bookmark } from '../../types';
import { ExternalLink, MoreVertical, Edit2, Trash2, Copy, Shield } from 'lucide-react';
import { ContextMenu, ContextMenuItem } from '../common/ContextMenu';
import { extractDomain, getDirectDomainFavicon, GLOBE_FALLBACK_SVG } from '../../services/faviconService';

interface BookmarkItemProps {
  bookmark: Bookmark;
  privacyMode?: boolean;
  compactMode?: boolean;
  showDescriptions?: boolean;
  showFavicons?: boolean;
  openInNewTab?: boolean;
  onEdit: (bm: Bookmark) => void;
  onDelete: (id: string) => void;
  onOpenIncognito: (url: string) => void;
  onMoveToBoard?: (bmId: string) => void;
}

const BookmarkItemComponent: React.FC<BookmarkItemProps> = ({
  bookmark,
  privacyMode,
  compactMode,
  showDescriptions = true,
  showFavicons = true,
  openInNewTab = true,
  onEdit,
  onDelete,
  onOpenIncognito,
}) => {
  const domain = extractDomain(bookmark.url);
  const [faviconStage, setFaviconStage] = useState<number>(0);

  const primaryFavicon = bookmark.favicon || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
  const directFavicon = getDirectDomainFavicon(bookmark.url);

  const currentFaviconSrc =
    faviconStage === 0 ? primaryFavicon : faviconStage === 1 ? directFavicon : GLOBE_FALLBACK_SVG;

  const handleFaviconError = () => {
    if (faviconStage === 0) {
      setFaviconStage(1);
    } else if (faviconStage === 1) {
      setFaviconStage(2);
    }
  };

  const [contextMenu, setContextMenu] = useState<{ isOpen: boolean; x: number; y: number }>({
    isOpen: false,
    x: 0,
    y: 0,
  });

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ isOpen: true, x: e.clientX, y: e.clientY });
  };

  const contextMenuItems: ContextMenuItem[] = [
    {
      id: 'open',
      label: 'Open Link',
      icon: <ExternalLink className="w-3.5 h-3.5" />,
      onClick: () => window.open(bookmark.url, openInNewTab ? '_blank' : '_self'),
    },
    {
      id: 'incognito',
      label: 'Open in Incognito',
      icon: <Shield className="w-3.5 h-3.5 text-purple-400" />,
      onClick: () => onOpenIncognito(bookmark.url),
    },
    {
      id: 'copy',
      label: 'Copy URL',
      icon: <Copy className="w-3.5 h-3.5" />,
      onClick: () => navigator.clipboard.writeText(bookmark.url),
    },
    {
      id: 'edit',
      label: 'Edit Bookmark',
      icon: <Edit2 className="w-3.5 h-3.5 text-cyan-400" />,
      onClick: () => onEdit(bookmark),
    },
    {
      id: 'delete',
      label: 'Move to Trash',
      icon: <Trash2 className="w-3.5 h-3.5 text-rose-400" />,
      danger: true,
      onClick: () => onDelete(bookmark.id),
    },
  ];

  return (
    <>
      <div
        onContextMenu={handleContextMenu}
        style={{
          background: 'rgba(255, 255, 255, 0.025)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
        }}
        className={`group relative flex items-center justify-between p-2.5 rounded-xl transition-all duration-150 cursor-pointer hover:bg-white/[0.055] hover:border-white/12 ${
          compactMode ? 'py-1.5' : 'py-2.5'
        }`}
      >
        <a
          href={bookmark.url}
          target={openInNewTab ? '_blank' : '_self'}
          rel="noreferrer"
          className="flex items-center space-x-3 min-w-0 flex-1 pr-2"
        >
          {/* Favicon Container */}
          {showFavicons && (
            <div className="w-6 h-6 rounded-lg bg-black/30 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
              <img
                src={currentFaviconSrc}
                alt=""
                onError={handleFaviconError}
                className="w-4 h-4 object-contain"
              />
            </div>
          )}

          {/* Bookmark Text */}
          <div className="min-w-0 flex-1">
            <div className={`text-xs font-semibold text-slate-100 group-hover:text-white truncate transition-colors drop-shadow-sm ${privacyMode ? 'privacy-blur' : ''}`}>
              {bookmark.title || domain}
            </div>
            {showDescriptions && bookmark.description && !compactMode && (
              <div className={`text-[11px] text-slate-300/80 truncate mt-0.5 ${privacyMode ? 'privacy-blur' : ''}`}>
                {bookmark.description}
              </div>
            )}
          </div>
        </a>

        {/* Action Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setContextMenu({ isOpen: true, x: e.clientX, y: e.clientY });
          }}
          className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-opacity"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>
      </div>

      <ContextMenu
        isOpen={contextMenu.isOpen}
        x={contextMenu.x}
        y={contextMenu.y}
        items={contextMenuItems}
        onClose={() => setContextMenu({ ...contextMenu, isOpen: false })}
      />
    </>
  );
};

export const BookmarkItem = memo(BookmarkItemComponent);
