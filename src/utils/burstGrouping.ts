import { ImageItem, ImageGroup } from '../types';

/**
 * Group images by timestamp proximity (burst grouping)
 *
 * Images taken within the specified time gap are grouped together.
 * Groups are sorted by most recent first.
 *
 * @param images - Array of ImageItem objects to group
 * @param gapMinutes - Time gap in minutes to separate groups (default: 30)
 * @returns Array of ImageGroup objects, sorted by most recent first
 *
 * Note: Phase 2 uses file.lastModified timestamp.
 * TODO Phase 3: Extract EXIF timestamp for more accurate grouping
 */
export function groupImagesByTime(
  images: ImageItem[],
  gapMinutes: number = 30
): ImageGroup[] {
  if (images.length === 0) return [];

  // Sort images by timestamp (newest first)
  const sortedImages = [...images].sort((a, b) => {
    const timeA = a.timestamp || 0;
    const timeB = b.timestamp || 0;
    return timeB - timeA; // Descending order (newest first)
  });

  const gapMilliseconds = gapMinutes * 60 * 1000;
  const groups: ImageGroup[] = [];
  let currentGroup: ImageItem[] = [sortedImages[0]];

  for (let i = 1; i < sortedImages.length; i++) {
    const currentImage = sortedImages[i];
    const previousImage = sortedImages[i - 1];

    const currentTime = currentImage.timestamp || 0;
    const previousTime = previousImage.timestamp || 0;
    const timeDiff = Math.abs(previousTime - currentTime);

    if (timeDiff <= gapMilliseconds) {
      // Within gap threshold, add to current group
      currentGroup.push(currentImage);
    } else {
      // Gap exceeded, start new group
      groups.push(createGroup(currentGroup));
      currentGroup = [currentImage];
    }
  }

  // Add the last group
  if (currentGroup.length > 0) {
    groups.push(createGroup(currentGroup));
  }

  return groups;
}

/**
 * Create an ImageGroup from an array of images
 */
function createGroup(images: ImageItem[]): ImageGroup {
  const timestamps = images
    .map((img) => img.timestamp || 0)
    .filter((t) => t > 0);

  const startTime = Math.min(...timestamps);
  const endTime = Math.max(...timestamps);

  return {
    id: `group-${startTime}-${images.length}`,
    images,
    startTime,
    endTime,
    date: formatDate(startTime),
  };
}

/**
 * Format timestamp as mm/dd/yyyy
 */
function formatDate(timestamp: number): string {
  if (!timestamp) return 'Unknown Date';

  const date = new Date(timestamp);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();

  return `${month}/${day}/${year}`;
}
