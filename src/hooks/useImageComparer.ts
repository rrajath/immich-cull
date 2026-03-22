import { useState, useCallback } from 'react';
import { ImageItem, PinnedState, ViewportState } from '../types';

export interface UseImageComparerReturn {
  images: ImageItem[];
  leftIndex: number;
  rightIndex: number;
  pinnedState: PinnedState;
  viewport: ViewportState;
  setImages: (images: ImageItem[]) => void;
  navigateNext: () => void;
  navigatePrevious: () => void;
  togglePin: () => void;
  swapPanes: () => void;
  updateViewport: (viewport: Partial<ViewportState>) => void;
  resetViewport: () => void;
}

const initialViewport: ViewportState = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
};

export function useImageComparer(): UseImageComparerReturn {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [leftIndex, setLeftIndex] = useState(0);
  const [rightIndex, setRightIndex] = useState(1);
  const [pinnedState, setPinnedState] = useState<PinnedState>({
    imageId: null,
    pane: null,
  });
  const [viewport, setViewport] = useState<ViewportState>(initialViewport);

  const navigateNext = useCallback(() => {
    if (images.length === 0) return;

    if (pinnedState.pane === 'left') {
      // Left is pinned, navigate right
      setRightIndex((prev) => Math.min(prev + 1, images.length - 1));
    } else if (pinnedState.pane === 'right') {
      // Right is pinned, navigate left
      setLeftIndex((prev) => Math.min(prev + 1, images.length - 1));
    } else {
      // Neither is pinned, move both forward
      setLeftIndex((prev) => {
        const newLeft = Math.min(prev + 1, images.length - 1);
        setRightIndex(Math.min(newLeft + 1, images.length - 1));
        return newLeft;
      });
    }
  }, [images.length, pinnedState.pane]);

  const navigatePrevious = useCallback(() => {
    if (images.length === 0) return;

    if (pinnedState.pane === 'left') {
      // Left is pinned, navigate right backward
      setRightIndex((prev) => Math.max(prev - 1, 0));
    } else if (pinnedState.pane === 'right') {
      // Right is pinned, navigate left backward
      setLeftIndex((prev) => Math.max(prev - 1, 0));
    } else {
      // Neither is pinned, move both backward
      setLeftIndex((prev) => {
        const newLeft = Math.max(prev - 1, 0);
        setRightIndex(Math.min(newLeft + 1, images.length - 1));
        return newLeft;
      });
    }
  }, [images.length, pinnedState.pane]);

  const togglePin = useCallback(() => {
    if (images.length === 0) return;

    if (pinnedState.pane) {
      // Unpin
      setPinnedState({ imageId: null, pane: null });
    } else {
      // Pin the left pane by default (can be changed based on user preference)
      setPinnedState({
        imageId: images[leftIndex]?.id || null,
        pane: 'left',
      });
    }
  }, [images, leftIndex, pinnedState.pane]);

  const swapPanes = useCallback(() => {
    const tempLeft = leftIndex;
    setLeftIndex(rightIndex);
    setRightIndex(tempLeft);

    // Swap pin state as well
    if (pinnedState.pane === 'left') {
      setPinnedState({
        imageId: images[rightIndex]?.id || null,
        pane: 'right',
      });
    } else if (pinnedState.pane === 'right') {
      setPinnedState({
        imageId: images[leftIndex]?.id || null,
        pane: 'left',
      });
    }
  }, [leftIndex, rightIndex, pinnedState.pane, images]);

  const updateViewport = useCallback((update: Partial<ViewportState>) => {
    setViewport((prev) => ({ ...prev, ...update }));
  }, []);

  const resetViewport = useCallback(() => {
    setViewport(initialViewport);
  }, []);

  const handleSetImages = useCallback((newImages: ImageItem[]) => {
    setImages(newImages);
    setLeftIndex(0);
    setRightIndex(Math.min(1, newImages.length - 1));
    setPinnedState({ imageId: null, pane: null });
    setViewport(initialViewport);
  }, []);

  return {
    images,
    leftIndex,
    rightIndex,
    pinnedState,
    viewport,
    setImages: handleSetImages,
    navigateNext,
    navigatePrevious,
    togglePin,
    swapPanes,
    updateViewport,
    resetViewport,
  };
}
