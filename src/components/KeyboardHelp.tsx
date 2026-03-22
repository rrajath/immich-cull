import { useEffect } from 'react';
import { defaultShortcuts } from '../hooks/useKeyboardShortcuts';
import styles from './KeyboardHelp.module.css';

interface KeyboardHelpProps {
  onClose: () => void;
}

export function KeyboardHelp({ onClose }: KeyboardHelpProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === '?') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Keyboard Shortcuts</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.shortcuts}>
          {defaultShortcuts.map((shortcut) => (
            <div key={shortcut.key} className={styles.shortcut}>
              <span className={styles.description}>{shortcut.description}</span>
              <span className={styles.key}>{shortcut.key}</span>
            </div>
          ))}
          <div className={styles.shortcut}>
            <span className={styles.description}>Zoom in/out</span>
            <span className={styles.key}>Scroll</span>
          </div>
          <div className={styles.shortcut}>
            <span className={styles.description}>Pan image</span>
            <span className={styles.key}>Click + Drag</span>
          </div>
        </div>

        <div className={styles.footer}>
          Press <strong>?</strong> or <strong>ESC</strong> to close this help
        </div>
      </div>
    </div>
  );
}
