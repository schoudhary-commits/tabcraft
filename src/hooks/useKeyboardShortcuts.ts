import { useEffect } from 'react';

interface ShortcutOptions {
  onOpenCommandPalette?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts({ onOpenCommandPalette, onEscape }: ShortcutOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K / Cmd+K -> Command Palette
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenCommandPalette?.();
        return;
      }

      // Escape -> Close Modals
      if (e.key === 'Escape') {
        onEscape?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenCommandPalette, onEscape]);
}
