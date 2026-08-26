import React, { useState, memo } from 'react';
import { Page } from '../../types';
import { Plus, Folder, Home, Briefcase, Code, Sparkles, Trash2, Edit2 } from 'lucide-react';
import { ContextMenu, ContextMenuItem } from '../common/ContextMenu';
import { Tooltip } from '../common/Tooltip';

interface TopNavigationProps {
  pages: Page[];
  activePageId: string;
  onSelectPage: (id: string) => void;
  onAddPage: () => void;
  onRenamePage: (id: string, title: string) => void;
  onDeletePage: (id: string) => void;
}

const TopNavigationComponent: React.FC<TopNavigationProps> = ({
  pages,
  activePageId,
  onSelectPage,
  onAddPage,
  onRenamePage,
  onDeletePage,
}) => {
  const [contextMenu, setContextMenu] = useState<{ isOpen: boolean; x: number; y: number; page: Page | null }>({
    isOpen: false,
    x: 0,
    y: 0,
    page: null,
  });

  const getPageIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Home':
        return <Home className="w-3.5 h-3.5" />;
      case 'Briefcase':
        return <Briefcase className="w-3.5 h-3.5" />;
      case 'Code':
        return <Code className="w-3.5 h-3.5" />;
      case 'Sparkles':
        return <Sparkles className="w-3.5 h-3.5" />;
      default:
        return <Folder className="w-3.5 h-3.5" />;
    }
  };

  const handleContextMenu = (e: React.MouseEvent, page: Page) => {
    e.preventDefault();
    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
      page,
    });
  };

  const contextMenuItems: ContextMenuItem[] = contextMenu.page
    ? [
        {
          id: 'rename',
          label: 'Rename Page',
          icon: <Edit2 className="w-3.5 h-3.5" />,
          onClick: () => {
            const newTitle = prompt('Enter new page name:', contextMenu.page?.title);
            if (newTitle && newTitle.trim()) {
              onRenamePage(contextMenu.page!.id, newTitle.trim());
            }
          },
        },
        {
          id: 'delete',
          label: 'Delete Page',
          icon: <Trash2 className="w-3.5 h-3.5 text-rose-400" />,
          danger: true,
          disabled: pages.length <= 1,
          onClick: () => onDeletePage(contextMenu.page!.id),
        },
      ]
    : [];

  return (
    <div className="flex items-center justify-center space-x-3 w-full py-2 px-1">
      {/* Scrollable Page Tabs Container */}
      <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1 shrink-0">
        {pages
          .sort((a, b) => a.order - b.order)
          .map((page) => {
            const isActive = page.id === activePageId;
            return (
              <button
                key={page.id}
                onClick={() => onSelectPage(page.id)}
                onContextMenu={(e) => handleContextMenu(e, page)}
                style={{
                  background: isActive ? 'rgba(10, 18, 30, 0.35)' : 'rgba(10, 15, 25, 0.16)',
                  backdropFilter: 'blur(18px) saturate(120%)',
                  WebkitBackdropFilter: 'blur(18px) saturate(120%)',
                  border: isActive ? '1px solid rgba(6, 182, 212, 0.4)' : '1px solid rgba(255, 255, 255, 0.10)',
                }}
                className={`relative flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 group shrink-0 ${
                  isActive
                    ? 'text-cyan-300 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className={isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}>
                  {getPageIcon(page.icon)}
                </span>
                <span className="drop-shadow-sm">{page.title}</span>

                {/* Subtle active glow pill under tab */}
                {isActive && (
                  <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-gradient-to-r from-cyan-400 to-teal-400 rounded-full shadow-[0_0_8px_#06B6D4]" />
                )}
              </button>
            );
          })}

        {/* Add Page Pill Button */}
        <Tooltip content="Create Page">
          <button
            onClick={onAddPage}
            style={{
              background: 'rgba(10, 15, 25, 0.16)',
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 255, 255, 0.10)',
            }}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-xs font-semibold transition-all shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Page</span>
          </button>
        </Tooltip>
      </div>

      {/* Right Context Menu */}
      <ContextMenu
        isOpen={contextMenu.isOpen}
        x={contextMenu.x}
        y={contextMenu.y}
        items={contextMenuItems}
        onClose={() => setContextMenu({ ...contextMenu, isOpen: false })}
      />
    </div>
  );
};

export const TopNavigation = memo(TopNavigationComponent);
