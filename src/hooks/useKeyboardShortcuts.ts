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
  { key: '?', action: 'TOGGLE_HELP', description: 'Toggle keyboard shortcuts help' },
  // Reserved for Phase 2:
  // { key: 'd', action: 'MARK_DELETE', description: 'Mark for deletion' },
  // { key: 'k', action: 'SKIP', description: 'Skip image' },
];

interface UseKeyboardShortcutsParams {
  onNext: () => void;
  onPrevious: () => void;
  onPin: () => void;
  onSwap: () => void;
  onToggleHelp: () => void;
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  onNext,
  onPrevious,
  onPin,
  onSwap,
  onToggleHelp,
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
        '?': onToggleHelp,
      };

      const handler = actionMap[event.key];
      if (handler) {
        event.preventDefault();
        handler();
      }
    },
    [enabled, onNext, onPrevious, onPin, onSwap, onToggleHelp]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
