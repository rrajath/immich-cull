/**
 * Trash service for moving files to OS trash/recycle bin
 *
 * NOTE: In Phase 1 (browser-based local file upload), we cannot access
 * actual file paths due to browser security restrictions. File objects from
 * <input type="file"> only provide the filename, not the full path.
 *
 * This service is prepared for:
 * - Phase 3: When working with Immich API (server-side deletion)
 * - Future: If the app is packaged as Electron or has a backend server
 *
 * For Phase 1, "deletion" means removing from the in-memory array and
 * revoking object URLs.
 */

import { ImageItem } from '../types';

/**
 * Move files to trash (OS trash/recycle bin)
 *
 * @param images - Array of ImageItem objects to delete
 * @returns Promise that resolves when deletion is complete
 *
 * Implementation notes:
 * - Phase 1: Browser environment - can only revoke object URLs
 * - Phase 3: Will call Immich API to delete from server
 * - Future: Could use 'trash' npm package if running in Node.js/Electron
 */
export async function moveToTrash(images: ImageItem[]): Promise<void> {
  // Phase 1: Browser environment limitation
  // We cannot access file system paths from File objects obtained via file input
  // All we can do is revoke the object URLs to free memory

  for (const image of images) {
    // Revoke the object URL to free memory
    if (image.url.startsWith('blob:')) {
      URL.revokeObjectURL(image.url);
    }
  }

  // In Phase 3, this will be replaced with:
  // await immichApi.moveToTrash(images.map(img => img.id));

  // If we ever have actual file paths (e.g., in Electron):
  // const trash = await import('trash');
  // const filePaths = images
  //   .map(img => img.file?.path)
  //   .filter((path): path is string => Boolean(path));
  // if (filePaths.length > 0) {
  //   await trash(filePaths);
  // }

  console.log(`[Phase 1] Removed ${images.length} images from memory. Note: Browser security prevents actual file deletion.`);
}
