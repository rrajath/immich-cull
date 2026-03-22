import { useState } from 'react';
import { useImageComparer } from '../hooks/useImageComparer';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { ImagePane } from './ImagePane';
import { KeyboardHelp } from './KeyboardHelp';
import { ImageItem } from '../types';
import styles from './ImageComparer.module.css';

interface ImageComparerProps {
  images: ImageItem[];
  onDelete?: (imageIds: string[]) => Promise<void>;
  onDeleteComplete?: (count: number) => void;
}

export function ImageComparer({ images, onDelete, onDeleteComplete }: ImageComparerProps) {
  const [showHelp, setShowHelp] = useState(false);
  const comparer = useImageComparer(onDelete, onDeleteComplete);

  // Set images when they change (including when more images are loaded)
  if (images.length > 0 && images.length !== comparer.images.length) {
    comparer.setImages(images);
  }

  useKeyboardShortcuts({
    onNext: comparer.navigateNext,
    onPrevious: comparer.navigatePrevious,
    onPin: comparer.togglePin,
    onSwap: comparer.swapPanes,
    onToggleHelp: () => setShowHelp((prev) => !prev),
    onMarkDelete: comparer.toggleMarkForDeletion,
    onCommitDeletions: comparer.commitDeletions,
    onCancelDeletions: comparer.cancelDeletions,
    onResetZoom: comparer.resetViewport,
    enabled: !showHelp,
  });

  const leftImage = comparer.images[comparer.leftIndex] || null;
  const rightImage = comparer.images[comparer.rightIndex] || null;
  const isLeftPinned = comparer.pinnedState.pane === 'left';
  const isRightPinned = comparer.pinnedState.pane === 'right';
  const isLeftMarked = leftImage ? comparer.markedForDeletion.has(leftImage.id) : false;
  const isRightMarked = rightImage ? comparer.markedForDeletion.has(rightImage.id) : false;

  return (
    <div className={styles.container}>
      <div className={styles.panes}>
        <div className={styles.paneWrapper}>
          <ImagePane
            image={leftImage}
            isPinned={isLeftPinned}
            isMarkedForDeletion={isLeftMarked}
            viewport={comparer.viewport}
            onViewportChange={comparer.updateViewport}
          />
          {leftImage && <div className={styles.filename}>{leftImage.name}</div>}
        </div>
        <div className={styles.divider} />
        <div className={styles.paneWrapper}>
          <ImagePane
            image={rightImage}
            isPinned={isRightPinned}
            isMarkedForDeletion={isRightMarked}
            viewport={comparer.viewport}
            onViewportChange={comparer.updateViewport}
          />
          {rightImage && <div className={styles.filename}>{rightImage.name}</div>}
        </div>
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
          {comparer.markedForDeletion.size > 0 && (
            <>
              {' • '}
              <span className={styles.deleteCount}>{comparer.markedForDeletion.size} marked</span>
            </>
          )}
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
            onClick={comparer.toggleMarkForDeletion}
            disabled={comparer.images.length === 0}
          >
            Mark
            <span className={styles.kbd}>D</span>
          </button>
          <button
            className={styles.button}
            onClick={comparer.resetViewport}
            disabled={comparer.images.length === 0}
          >
            Reset Zoom
            <span className={styles.kbd}>R</span>
          </button>
          {comparer.markedForDeletion.size > 0 && (
            <>
              <button
                className={`${styles.button} ${styles.danger}`}
                onClick={comparer.commitDeletions}
              >
                Commit
                <span className={styles.kbd}>↵</span>
              </button>
              <button
                className={styles.button}
                onClick={comparer.cancelDeletions}
              >
                Cancel
                <span className={styles.kbd}>ESC</span>
              </button>
            </>
          )}
          <button className={styles.helpButton} onClick={() => setShowHelp((prev) => !prev)}>
            ?
          </button>
        </div>
      </div>

      {showHelp && <KeyboardHelp onClose={() => setShowHelp(false)} />}
    </div>
  );
}
