// Core image interface
export interface ImageItem {
  id: string;
  url: string;
  name: string;
  file: File | null; // File object for local uploads, null for Immich assets
  timestamp?: number; // Timestamp for burst grouping (Phase 2+)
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

// Image group for burst grouping (Phase 2)
export interface ImageGroup {
  id: string;
  images: ImageItem[];
  startTime: number; // Timestamp of first image in group
  endTime: number;   // Timestamp of last image in group
  date: string;      // Formatted date (mm/dd/yyyy)
}

// App settings
export interface AppSettings {
  burstGroupGapMinutes: number; // Time gap in minutes to separate groups (default: 30)
}

// Image source interface for abstraction (Phase 1: local, Phase 3: Immich API)
export interface IImageSource {
  loadImages(files: File[]): Promise<ImageItem[]>;
  getImageUrl(imageId: string): string;
}
