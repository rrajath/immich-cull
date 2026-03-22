import { useRef, useEffect, useState } from 'react';
import { ImageItem, ViewportState } from '../types';
import styles from './ImagePane.module.css';

interface ImagePaneProps {
  image: ImageItem | null;
  isPinned: boolean;
  isMarkedForDeletion: boolean;
  viewport: ViewportState;
  onViewportChange: (viewport: Partial<ViewportState>) => void;
}

export function ImagePane({ image, isPinned, isMarkedForDeletion, viewport, onViewportChange }: ImagePaneProps) {
  const paneRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });

  useEffect(() => {
    const pane = paneRef.current;
    if (!pane) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();

      // Reduced sensitivity: 2% change per scroll instead of 10%
      const delta = e.deltaY > 0 ? 0.98 : 1.02;
      const newScale = Math.max(0.1, Math.min(10, viewport.scale * delta));

      onViewportChange({ scale: newScale });
    };

    pane.addEventListener('wheel', handleWheel, { passive: false });
    return () => pane.removeEventListener('wheel', handleWheel);
  }, [viewport.scale, onViewportChange]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: viewport.offsetX,
      offsetY: viewport.offsetY,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;

    onViewportChange({
      offsetX: dragStartRef.current.offsetX + deltaX,
      offsetY: dragStartRef.current.offsetY + deltaY,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  if (!image) {
    return (
      <div className={styles.pane}>
        <div className={styles.empty}>No Image</div>
      </div>
    );
  }

  const transform = `translate(${viewport.offsetX}px, ${viewport.offsetY}px) scale(${viewport.scale})`;

  const paneClassName = `${styles.pane} ${isMarkedForDeletion ? styles.marked : ''}`;

  return (
    <div
      ref={paneRef}
      className={paneClassName}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {isPinned && (
        <>
          <div className={styles.pinIndicator}>Pinned</div>
          <div className={styles.cornerMarks}>
            <div className={`${styles.cornerMark} ${styles.topLeft}`} />
            <div className={`${styles.cornerMark} ${styles.topRight}`} />
            <div className={`${styles.cornerMark} ${styles.bottomLeft}`} />
            <div className={`${styles.cornerMark} ${styles.bottomRight}`} />
          </div>
        </>
      )}
      {isMarkedForDeletion && (
        <div className={styles.deleteIndicator}>
          <span className={styles.deleteIcon}>🗑️</span>
          <span>Marked for Deletion</span>
        </div>
      )}
      <div className={styles.paneInner} style={{ transform }}>
        <img src={image.url} alt={image.name} className={styles.image} />
      </div>
      <div className={styles.imageName}>{image.name}</div>
    </div>
  );
}
