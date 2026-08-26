import React, { useState, memo, useMemo } from 'react';
import { Board, Bookmark } from '../../types';
import { BookmarkItem } from './BookmarkItem';
import { Plus, MoreVertical, GripVertical, Edit2, Trash2 } from 'lucide-react';
import { ContextMenu, ContextMenuItem } from '../common/ContextMenu';
import { Tooltip } from '../common/Tooltip';
import { Draggable, Droppable } from '@hello-pangea/dnd';

interface BoardCardProps {
  board: Board;
  bookmarks: Bookmark[];
  index: number;
  privacyMode?: boolean;
  compactMode?: boolean;
  showDescriptions?: boolean;
  showFavicons?: boolean;
  openInNewTab?: boolean;
  onAddBookmark: (boardId: string) => void;
  onEditBookmark: (bm: Bookmark) => void;
  onDeleteBookmark: (id: string) => void;
  onOpenIncognito: (url: string) => void;
  onRenameBoard: (boardId: string) => void;
  onDeleteBoard: (boardId: string) => void;
}

const BoardCardComponent: React.FC<BoardCardProps> = ({
  board,
  bookmarks,
  index,
  privacyMode,
  compactMode,
  showDescriptions,
  showFavicons,
  openInNewTab,
  onAddBookmark,
  onEditBookmark,
  onDeleteBookmark,
  onOpenIncognito,
  onRenameBoard,
  onDeleteBoard,
}) => {
  const [contextMenu, setContextMenu] = useState<{ isOpen: boolean; x: number; y: number }>({
    isOpen: false,
    x: 0,
    y: 0,
  });

  const boardBookmarks = useMemo(() => {
    return bookmarks
      .filter((bm) => bm.boardId === board.id)
      .sort((a, b) => a.order - b.order);
  }, [bookmarks, board.id]);

  const contextMenuItems: ContextMenuItem[] = [
    {
      id: 'add-bm',
      label: 'Add Bookmark',
      icon: <Plus className="w-3.5 h-3.5 text-cyan-400" />,
      onClick: () => onAddBookmark(board.id),
    },
    {
      id: 'rename-board',
      label: 'Rename Board',
      icon: <Edit2 className="w-3.5 h-3.5" />,
      onClick: () => onRenameBoard(board.id),
    },
    {
      id: 'delete-board',
      label: 'Delete Board',
      icon: <Trash2 className="w-3.5 h-3.5 text-rose-400" />,
      danger: true,
      onClick: () => onDeleteBoard(board.id),
    },
  ];

  return (
    <Draggable draggableId={board.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          style={{
            ...provided.draggableProps.style,
            background: 'rgba(10, 15, 25, 0.18)',
            backdropFilter: 'blur(18px) saturate(125%)',
            WebkitBackdropFilter: 'blur(18px) saturate(125%)',
            border: '1px solid rgba(255, 255, 255, 0.10)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          }}
          className={`relative rounded-2xl p-4 flex flex-col transition-all duration-200 ${
            snapshot.isDragging ? 'ring-2 ring-cyan-500/50 z-30 opacity-95 scale-[1.01]' : 'hover:border-white/20'
          }`}
        >
          {/* Board Card Header */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
            <div className="flex items-center space-x-2.5 min-w-0">
              {/* Drag Handle */}
              <div {...provided.dragHandleProps} className="text-slate-400/60 hover:text-slate-200 cursor-grab active:cursor-grabbing p-0.5">
                <GripVertical className="w-4 h-4" />
              </div>

              {/* Board Title */}
              <h3 className="text-sm font-semibold text-white truncate tracking-tight flex items-center space-x-1.5 drop-shadow-sm">
                <span>{board.title}</span>
                {board.isInbox && (
                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] uppercase font-mono tracking-wider border border-cyan-500/30">
                    Inbox
                  </span>
                )}
              </h3>

              {/* Count Badge */}
              <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-slate-300">
                {boardBookmarks.length}
              </span>
            </div>

            {/* Header Controls */}
            <div className="flex items-center space-x-1 shrink-0">
              <Tooltip content="Add Bookmark">
                <button
                  onClick={() => onAddBookmark(board.id)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-white/10 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </Tooltip>

              <button
                onClick={(e) => setContextMenu({ isOpen: true, x: e.clientX, y: e.clientY })}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Droppable Bookmark List Container */}
          <Droppable droppableId={board.id} type="BOOKMARK">
            {(dropProvided, dropSnapshot) => (
              <div
                ref={dropProvided.innerRef}
                {...dropProvided.droppableProps}
                className={`flex-1 min-h-[80px] space-y-2 rounded-xl transition-colors ${
                  dropSnapshot.isDraggingOver ? 'bg-cyan-500/10 border border-dashed border-cyan-500/40 p-1' : ''
                }`}
              >
                {boardBookmarks.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center p-4 text-center border border-dashed border-white/10 rounded-xl text-slate-400">
                    <p className="text-xs mb-2">No bookmarks in this board</p>
                    <button
                      onClick={() => onAddBookmark(board.id)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                    >
                      + Add Link
                    </button>
                  </div>
                ) : (
                  boardBookmarks.map((bm, bmIndex) => (
                    <Draggable key={bm.id} draggableId={bm.id} index={bmIndex}>
                      {(bmProvided, bmSnapshot) => (
                        <div
                          ref={bmProvided.innerRef}
                          {...bmProvided.draggableProps}
                          {...bmProvided.dragHandleProps}
                          className={`${bmSnapshot.isDragging ? 'shadow-2xl scale-[1.02] z-40' : ''}`}
                        >
                          <BookmarkItem
                            bookmark={bm}
                            privacyMode={privacyMode}
                            compactMode={compactMode}
                            showDescriptions={showDescriptions}
                            showFavicons={showFavicons}
                            openInNewTab={openInNewTab}
                            onEdit={onEditBookmark}
                            onDelete={onDeleteBookmark}
                            onOpenIncognito={onOpenIncognito}
                          />
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {dropProvided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Board Context Menu */}
          <ContextMenu
            isOpen={contextMenu.isOpen}
            x={contextMenu.x}
            y={contextMenu.y}
            items={contextMenuItems}
            onClose={() => setContextMenu({ ...contextMenu, isOpen: false })}
          />
        </div>
      )}
    </Draggable>
  );
};

export const BoardCard = memo(BoardCardComponent);
