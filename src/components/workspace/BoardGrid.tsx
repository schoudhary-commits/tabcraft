import React from 'react';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { Board, Bookmark, Page } from '../../types';
import { BoardCard } from './BoardCard';
import { EmptyState } from '../feedback/EmptyState';

interface BoardGridProps {
  activePage: Page;
  boards: Board[];
  bookmarks: Bookmark[];
  privacyMode?: boolean;
  compactMode?: boolean;
  gridColumns?: number;
  showDescriptions?: boolean;
  showFavicons?: boolean;
  openInNewTab?: boolean;
  onAddBookmark: (boardId?: string) => void;
  onEditBookmark: (bm: Bookmark) => void;
  onDeleteBookmark: (id: string) => void;
  onOpenIncognito: (url: string) => void;
  onAddBoard: () => void;
  onRenameBoard: (boardId: string) => void;
  onDeleteBoard: (boardId: string) => void;
  onReorderBoards: (pageId: string, reorderedBoards: Board[]) => void;
  onMoveBookmark: (bmId: string, targetBoardId: string, newIndex: number) => void;
  onReorderBookmarksInBoard: (boardId: string, reorderedBookmarks: Bookmark[]) => void;
  onImportModalOpen?: () => void;
}

export const BoardGrid: React.FC<BoardGridProps> = ({
  activePage,
  boards,
  bookmarks,
  privacyMode,
  compactMode,
  gridColumns = 3,
  showDescriptions,
  showFavicons,
  openInNewTab,
  onAddBookmark,
  onEditBookmark,
  onDeleteBookmark,
  onOpenIncognito,
  onAddBoard,
  onRenameBoard,
  onDeleteBoard,
  onReorderBoards,
  onMoveBookmark,
  onReorderBookmarksInBoard,
  onImportModalOpen,
}) => {
  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId, type } = result;
    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    // Reordering Boards
    if (type === 'BOARD') {
      const reordered = Array.from(boards);
      const [removed] = reordered.splice(source.index, 1);
      reordered.splice(destination.index, 0, removed);
      onReorderBoards(activePage.id, reordered);
      return;
    }

    // Reordering or Moving Bookmarks across Boards
    if (type === 'BOOKMARK') {
      const sourceBoardId = source.droppableId;
      const destBoardId = destination.droppableId;

      if (sourceBoardId === destBoardId) {
        // Same board reorder
        const boardBms = bookmarks
          .filter((bm) => bm.boardId === sourceBoardId)
          .sort((a, b) => a.order - b.order);

        const reorderedBms = Array.from(boardBms);
        const [moved] = reorderedBms.splice(source.index, 1);
        reorderedBms.splice(destination.index, 0, moved);

        onReorderBookmarksInBoard(sourceBoardId, reorderedBms);
      } else {
        // Moving across boards
        onMoveBookmark(draggableId, destBoardId, destination.index);
      }
    }
  };

  if (boards.length === 0) {
    return (
      <EmptyState
        type="empty-page"
        onPrimaryAction={onAddBoard}
        onSecondaryAction={onImportModalOpen}
        primaryActionLabel="Create Board"
        secondaryActionLabel="Import Bookmarks"
      />
    );
  }

  // Dynamic Tailwind Column class mapping
  const colClasses: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-6',
  };

  const gridClass = colClasses[gridColumns] || colClasses[3];

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="board-grid" type="BOARD" direction="horizontal">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`grid ${gridClass} gap-5 py-4 items-start`}
          >
            {boards.map((board, index) => (
              <BoardCard
                key={board.id}
                board={board}
                bookmarks={bookmarks}
                index={index}
                privacyMode={privacyMode}
                compactMode={compactMode}
                showDescriptions={showDescriptions}
                showFavicons={showFavicons}
                openInNewTab={openInNewTab}
                onAddBookmark={(bId) => onAddBookmark(bId)}
                onEditBookmark={onEditBookmark}
                onDeleteBookmark={onDeleteBookmark}
                onOpenIncognito={onOpenIncognito}
                onRenameBoard={onRenameBoard}
                onDeleteBoard={onDeleteBoard}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};
