// Core image interface
export interface ImageItem {
  id: string;
  url: string;
  name: string;
  file: File;
  timestamp?: number; // For future burst grouping in Phase 2
}

// Viewport state for synchronized zoom/pan
export interface ViewportState {
  scale: number;
  offsetX: number;
  offsetY: number;
}

// Pinned image state
export interface PinnedState {
  imageId: string | null;
  pane: 'left' | 'right' | null;
}

// Keyboard action types
export type KeyboardAction =
  | 'NEXT'
  | 'PREVIOUS'
  | 'PIN'
  | 'SWAP'
  | 'TOGGLE_HELP'
  | 'MARK_DELETE'
  | 'COMMIT_DELETIONS'
  | 'CANCEL_DELETIONS'
  | 'RESET_ZOOM';

// Image source interface for abstraction (Phase 1: local, Phase 3: Immich API)
export interface IImageSource {
  loadImages(files: File[]): Promise<ImageItem[]>;
  getImageUrl(imageId: string): string;
}
