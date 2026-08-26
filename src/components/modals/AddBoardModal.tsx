import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { FolderPlus } from 'lucide-react';
import { Page } from '../../types';

interface AddBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages: Page[];
  activePageId: string;
  onSave: (pageId: string, title: string, color?: string) => void;
}

const COLOR_PRESETS = [
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#8B5CF6', // Purple
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#3B82F6', // Blue
  '#F43F5E', // Rose
];

export const AddBoardModal: React.FC<AddBoardModalProps> = ({
  isOpen,
  onClose,
  pages,
  activePageId,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [selectedPageId, setSelectedPageId] = useState(activePageId);
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(selectedPageId, title.trim(), selectedColor);
    setTitle('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Board"
      icon={<FolderPlus className="w-5 h-5 text-cyan-400" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
        <div>
          <label className="block text-slate-300 mb-1.5 font-semibold">Board Name *</label>
          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. AI Tools & Models"
            className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-300 mb-1.5 font-semibold">Target Page</label>
          <select
            value={selectedPageId}
            onChange={(e) => setSelectedPageId(e.target.value)}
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
          <label className="block text-slate-300 mb-1.5 font-semibold">Accent Color</label>
          <div className="flex items-center space-x-2.5">
            {COLOR_PRESETS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`w-7 h-7 rounded-full transition-all ${
                  selectedColor === color ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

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
            Create Board
          </button>
        </div>
      </form>
    </Modal>
  );
};
