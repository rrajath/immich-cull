import { useEffect, useCallback } from 'react';
import { KeyboardAction } from '../types';

export interface KeyboardShortcutConfig {
  key: string;
  action: KeyboardAction;
  description: string;
}

export const defaultShortcuts: KeyboardShortcutConfig[] = [
  { key: 'ArrowRight', action: 'NEXT', description: 'Next image' },
  { key: 'ArrowLeft', action: 'PREVIOUS', description: 'Previous image' },
  { key: 'p', action: 'PIN', description: 'Pin/unpin image' },
  { key: 's', action: 'SWAP', description: 'Swap left/right panes' },
  { key: 'd', action: 'MARK_DELETE', description: 'Mark/unmark for deletion' },
  { key: 'r', action: 'RESET_ZOOM', description: 'Reset zoom' },
  { key: 'Enter', action: 'COMMIT_DELETIONS', description: 'Commit deletions' },
  { key: 'Escape', action: 'CANCEL_DELETIONS', description: 'Cancel deletions / Go back' },
  { key: '?', action: 'TOGGLE_HELP', description: 'Toggle keyboard shortcuts help' },
];

interface UseKeyboardShortcutsParams {
  onNext: () => void;
  onPrevious: () => void;
  onPin: () => void;
  onSwap: () => void;
  onToggleHelp: () => void;
  onMarkDelete: () => void;
  onCommitDeletions: () => void;
  onCancelDeletions: () => void;
  onResetZoom: () => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  onNext,
  onPrevious,
  onPin,
  onSwap,
  onToggleHelp,
  onMarkDelete,
  onCommitDeletions,
  onCancelDeletions,
  onResetZoom,
  enabled = true,
}: UseKeyboardShortcutsParams) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Ignore if user is typing in an input field
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const actionMap: Record<string, () => void> = {
        'ArrowRight': onNext,
        'ArrowLeft': onPrevious,
        'p': onPin,
        's': onSwap,
        'd': onMarkDelete,
        'r': onResetZoom,
        'Enter': onCommitDeletions,
        'Escape': onCancelDeletions,
        '?': onToggleHelp,
      };

      const handler = actionMap[event.key];
      if (handler) {
        event.preventDefault();
        handler();
      }
    },
    [enabled, onNext, onPrevious, onPin, onSwap, onToggleHelp, onMarkDelete, onCommitDeletions, onCancelDeletions, onResetZoom]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
