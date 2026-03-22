import { useSearchParams, useNavigate } from 'react-router-dom';
import { ImageComparer } from '../components/ImageComparer';
import { ImageItem } from '../types';
import styles from './LibraryPage.module.css';

interface LibraryPageProps {
  images: ImageItem[];
  groupId?: string | null;
  hasMore?: boolean;
  onLoadMore?: () => void;
  loadingMore?: boolean;
  loading?: boolean;
  onDelete?: (imageIds: string[]) => Promise<void>;
  onDeleteComplete?: (count: number) => void;
}

export function LibraryPage({
  images,
  groupId,
  hasMore = false,
  onLoadMore,
  loadingMore = false,
  loading = false,
  onDelete,
  onDeleteComplete,
}: LibraryPageProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeGroupId = groupId || searchParams.get('groupId');
  const albumId = searchParams.get('albumId');

  const handleBackToGroups = () => {
    navigate('/groups');
  };

  const handleBackToAlbums = () => {
    navigate('/albums');
  };

  return (
    <div className={styles.container}>
      {(activeGroupId || albumId) && (
        <div className={styles.topNav}>
          {activeGroupId && (
            <>
              <button className={styles.backButton} onClick={handleBackToGroups}>
                ← Back to Groups
              </button>
              <div className={styles.label}>Viewing Group</div>
            </>
          )}
          {albumId && (
            <>
              <button className={styles.backButton} onClick={handleBackToAlbums}>
                ← Back to Albums
              </button>
              <div className={styles.label}>Viewing Album</div>
            </>
          )}
        </div>
      )}
      {loading ? (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <div className={styles.loadingText}>Loading assets...</div>
        </div>
      ) : (
        <>
          <ImageComparer images={images} onDelete={onDelete} onDeleteComplete={onDeleteComplete} />
          {hasMore && onLoadMore && (
            <div className={styles.loadMoreContainer}>
              <button
                className={styles.loadMoreButton}
                onClick={onLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading...' : 'Load More Photos'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
