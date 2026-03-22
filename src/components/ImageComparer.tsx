import { useState } from 'react';
import { useImageComparer } from '../hooks/useImageComparer';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { ImagePane } from './ImagePane';
import { KeyboardHelp } from './KeyboardHelp';
import { ImageItem } from '../types';
import styles from './ImageComparer.module.css';

interface ImageComparerProps {
  images: ImageItem[];
}

export function ImageComparer({ images }: ImageComparerProps) {
  const [showHelp, setShowHelp] = useState(false);
  const comparer = useImageComparer();

  // Set images when they change
  if (images.length > 0 && comparer.images.length === 0) {
    comparer.setImages(images);
  }

  useKeyboardShortcuts({
    onNext: comparer.navigateNext,
    onPrevious: comparer.navigatePrevious,
    onPin: comparer.togglePin,
    onSwap: comparer.swapPanes,
    onToggleHelp: () => setShowHelp((prev) => !prev),
    enabled: !showHelp,
  });

  const leftImage = comparer.images[comparer.leftIndex] || null;
  const rightImage = comparer.images[comparer.rightIndex] || null;
  const isLeftPinned = comparer.pinnedState.pane === 'left';
  const isRightPinned = comparer.pinnedState.pane === 'right';

  return (
    <div className={styles.container}>
      <div className={styles.panes}>
        <ImagePane
          image={leftImage}
          isPinned={isLeftPinned}
          viewport={comparer.viewport}
          onViewportChange={comparer.updateViewport}
        />
        <div className={styles.divider} />
        <ImagePane
          image={rightImage}
          isPinned={isRightPinned}
          viewport={comparer.viewport}
          onViewportChange={comparer.updateViewport}
        />
      </div>

      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <button
            className={styles.button}
            onClick={comparer.navigatePrevious}
            disabled={comparer.images.length === 0}
          >
            Previous
            <span className={styles.kbd}>←</span>
          </button>
          <button
            className={styles.button}
            onClick={comparer.navigateNext}
            disabled={comparer.images.length === 0}
          >
            Next
            <span className={styles.kbd}>→</span>
          </button>
        </div>

        <div className={styles.stats}>
          Viewing{' '}
          <span>
            {leftImage ? comparer.leftIndex + 1 : 0} / {rightImage ? comparer.rightIndex + 1 : 0}
          </span>{' '}
          of <span>{comparer.images.length}</span>
        </div>

        <div className={styles.controlGroup}>
          <button
            className={`${styles.button} ${comparer.pinnedState.pane ? styles.primary : ''}`}
            onClick={comparer.togglePin}
            disabled={comparer.images.length === 0}
          >
            {comparer.pinnedState.pane ? 'Unpin' : 'Pin'}
            <span className={styles.kbd}>P</span>
          </button>
          <button
            className={styles.button}
            onClick={comparer.swapPanes}
            disabled={comparer.images.length === 0}
          >
            Swap
            <span className={styles.kbd}>S</span>
          </button>
          <button
            className={styles.button}
            onClick={comparer.resetViewport}
            disabled={comparer.images.length === 0}
          >
            Reset Zoom
          </button>
          <button className={styles.helpButton} onClick={() => setShowHelp((prev) => !prev)}>
            ?
          </button>
        </div>
      </div>

      {showHelp && <KeyboardHelp onClose={() => setShowHelp(false)} />}
    </div>
  );
}
