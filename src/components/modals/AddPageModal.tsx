import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { FolderPlus, Home, Briefcase, Code, Sparkles, Folder } from 'lucide-react';

interface AddPageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, icon?: string) => void;
}

const ICON_OPTIONS = [
  { id: 'Folder', label: 'Folder', icon: <Folder className="w-4 h-4" /> },
  { id: 'Home', label: 'Home', icon: <Home className="w-4 h-4" /> },
  { id: 'Briefcase', label: 'Work', icon: <Briefcase className="w-4 h-4" /> },
  { id: 'Code', label: 'Code', icon: <Code className="w-4 h-4" /> },
  { id: 'Sparkles', label: 'Sparkles', icon: <Sparkles className="w-4 h-4" /> },
];

export const AddPageModal: React.FC<AddPageModalProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('Folder');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(title.trim(), selectedIcon);
    setTitle('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Page Workspace"
      icon={<FolderPlus className="w-5 h-5 text-cyan-400" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
        <div>
          <label className="block text-slate-300 mb-1.5 font-semibold">Page Title *</label>
          <input
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Personal Projects"
            className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-300 mb-1.5 font-semibold">Icon</label>
          <div className="flex items-center space-x-2">
            {ICON_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedIcon(opt.id)}
                className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${
                  selectedIcon === opt.id
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-md'
                    : 'glass-panel text-slate-400 hover:text-white'
                }`}
              >
                {opt.icon}
              </button>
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
            Create Page
          </button>
        </div>
      </form>
    </Modal>
  );
};
