import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, X, RefreshCw, AlertOctagon } from 'lucide-react';
import { TrashItem } from '../../types';
import { EmptyState } from '../feedback/EmptyState';

interface TrashDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  trash: TrashItem[];
  onRestore: (id: string) => void;
  onEmptyTrash: () => void;
}

export const TrashDrawer: React.FC<TrashDrawerProps> = ({
  isOpen,
  onClose,
  trash,
  onRestore,
  onEmptyTrash,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Right Drawer */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-md h-full glass-panel border-l border-white/10 shadow-2xl z-10 flex flex-col p-6 text-xs font-medium"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Trash & Recovery</h3>
                <p className="text-[11px] text-slate-400">Items remain here until permanently deleted.</p>
              </div>
            </div>

            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Controls */}
          {trash.length > 0 && (
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 font-semibold">{trash.length} items in trash</span>
              <button
                onClick={onEmptyTrash}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 transition-colors font-semibold"
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>Empty Trash</span>
              </button>
            </div>
          )}

          {/* List Items */}
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 pr-1">
            {trash.length === 0 ? (
              <EmptyState type="empty-trash" />
            ) : (
              trash.map((tItem) => {
                const title = (tItem.item as any).title || (tItem.item as any).url || 'Untitled Item';
                const dateStr = new Date(tItem.deletedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={tItem.id}
                    className="flex items-center justify-between p-3 rounded-xl glass-panel border border-white/10 hover:border-white/20 transition-colors"
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="flex items-center space-x-2">
                        <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] uppercase font-mono text-slate-300">
                          {tItem.type}
                        </span>
                        <span className="font-semibold text-white truncate">{title}</span>
                      </div>

                      <div className="text-[10px] text-slate-400 mt-1 flex items-center space-x-2">
                        <span>Deleted {dateStr}</span>
                        {tItem.boardTitle && <span>• Board: {tItem.boardTitle}</span>}
                      </div>
                    </div>

                    <button
                      onClick={() => onRestore(tItem.id)}
                      className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30 transition-colors font-semibold shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
