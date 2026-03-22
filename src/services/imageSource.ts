import { ImageItem, IImageSource } from '../types';

/**
 * Local file-based image source for Phase 1
 * This will be swapped with ImmichImageSource in Phase 3
 */
export class LocalImageSource implements IImageSource {
  private imageCache: Map<string, ImageItem> = new Map();

  async loadImages(files: File[]): Promise<ImageItem[]> {
    const imageItems: ImageItem[] = [];

    for (const file of files) {
      // Only accept image files
      if (!file.type.startsWith('image/')) {
        continue;
      }

      // Generate a unique ID for each image
      const id = `${file.name}-${file.size}-${file.lastModified}`;
      const url = URL.createObjectURL(file);

      const imageItem: ImageItem = {
        id,
        url,
        name: file.name,
        file,
        timestamp: file.lastModified,
      };

      this.imageCache.set(id, imageItem);
      imageItems.push(imageItem);
    }

    // Sort by file name for consistent ordering
    return imageItems.sort((a, b) => a.name.localeCompare(b.name));
  }

  getImageUrl(imageId: string): string {
    const image = this.imageCache.get(imageId);
    if (!image) {
      throw new Error(`Image not found: ${imageId}`);
    }
    return image.url;
  }

  /**
   * Clean up object URLs when no longer needed
   */
  cleanup(): void {
    for (const image of this.imageCache.values()) {
      URL.revokeObjectURL(image.url);
    }
    this.imageCache.clear();
  }
}

// Export a singleton instance for Phase 1
// In Phase 3, this will be replaced with a factory function that returns
// either LocalImageSource or ImmichImageSource based on configuration
export const imageSource = new LocalImageSource();
