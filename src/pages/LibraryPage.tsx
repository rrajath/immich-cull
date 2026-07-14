import { useState, useEffect } from 'react';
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
  getThumbnailUrl?: (assetId: string) => Promise<string>;
}

function Thumbnail({
  image,
  index,
  getThumbnailUrl,
  onClick,
}: {
  image: ImageItem;
  index: number;
  getThumbnailUrl: (assetId: string) => Promise<string>;
  onClick: () => void;
}) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    let objectUrl: string | null = null;

    getThumbnailUrl(image.id)
      .then((url) => {
        if (mounted) {
          objectUrl = url;
          setThumbnailUrl(url);
        }
      })
      .catch((err) => {
        console.error('Failed to load thumbnail:', err);
        if (mounted) {
          setError(true);
        }
      });

    return () => {
      mounted = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [image.id, getThumbnailUrl]);

  return (
    <div className={styles.thumbnailCard} onClick={onClick}>
      <div className={styles.thumbnailImage}>
        {error ? (
          <div className={styles.placeholder}>📷</div>
        ) : !thumbnailUrl ? (
          <div className={styles.placeholder}>Loading...</div>
        ) : (
          <img src={thumbnailUrl} alt={image.name} />
        )}
      </div>
      <div className={styles.thumbnailName}>{image.name}</div>
      <div className={styles.thumbnailIndex}>#{index + 1}</div>
    </div>
  );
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
  getThumbnailUrl,
}: LibraryPageProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeGroupId = groupId || searchParams.get('groupId');
  const albumId = searchParams.get('albumId');
  const startIndexParam = searchParams.get('startIndex');
  const startIndex = startIndexParam ? parseInt(startIndexParam, 10) : undefined;
  const [stats, setStats] = useState({ leftIndex: 0, rightIndex: 0, total: 0, markedCount: 0 });

  // Handle Esc key to go back
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeGroupId) {
          navigate('/groups');
        } else if (albumId) {
          navigate(`/albums/${albumId}`);
        } else if (startIndex !== undefined) {
          navigate('/library');
        } else {
          // In thumbnail grid view, go back to home
          navigate('/');
        }
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [activeGroupId, albumId, startIndex, navigate]);

  // Determine if we should show thumbnail grid or comparison view
  // Show thumbnails if: no groupId, no albumId, no startIndex
  const showThumbnails = !activeGroupId && !albumId && startIndex === undefined && getThumbnailUrl;

  const handleBackToGroups = () => {
    navigate('/groups');
  };

  const handleBackToAlbums = () => {
    // Navigate back to the album detail view if albumId is present
    if (albumId) {
      navigate(`/albums/${albumId}`);
    } else {
      navigate('/albums');
    }
  };

  const handleThumbnailClick = (index: number) => {
    navigate(`/library?startIndex=${index}`);
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleGroupAssets = () => {
    navigate('/groups', { state: { images } });
  };

  // Thumbnail grid view
  if (showThumbnails) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.backButton} onClick={handleBackToHome}>
              ← Back
            </button>
            <button className={styles.groupButton} onClick={handleGroupAssets}>
              Group Assets
            </button>
          </div>
          <h1 className={styles.title}>Library</h1>
          <div className={styles.stats}>
            {images.length} {images.length === 1 ? 'photo' : 'photos'}
          </div>
        </div>

        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner}></div>
            <div className={styles.loadingText}>Loading photos...</div>
          </div>
        ) : images.length === 0 ? (
          <div className={styles.empty}>
            <p>No photos in library</p>
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {images.map((image, index) => (
                <Thumbnail
                  key={image.id}
                  image={image}
                  index={index}
                  getThumbnailUrl={getThumbnailUrl!}
                  onClick={() => handleThumbnailClick(index)}
                />
              ))}
            </div>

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

  // Comparison view
  return (
    <div className={styles.container}>
      <div className={styles.topNav}>
        <div className={styles.navLeft}>
          {activeGroupId && (
            <>
              <button className={styles.backButton} onClick={handleBackToGroups}>
                ← Back
              </button>
              <div className={styles.label}>Viewing Group</div>
            </>
          )}
          {albumId && (
            <>
              <button className={styles.backButton} onClick={handleBackToAlbums}>
                ← Back
              </button>
              <div className={styles.label}>Viewing Album</div>
            </>
          )}
          {!activeGroupId && !albumId && startIndex !== undefined && (
            <>
              <button className={styles.backButton} onClick={() => navigate('/library')}>
                ← Back
              </button>
              <div className={styles.label}>Library</div>
            </>
          )}
          {!activeGroupId && !albumId && startIndex === undefined && (
            <div className={styles.label}>Library</div>
          )}
        </div>
        <div className={styles.statsAndActions}>
          <div className={styles.stats}>
            Viewing{' '}
            <span>
              {stats.leftIndex + 1} / {stats.rightIndex + 1}
            </span>{' '}
            of <span>{stats.total}</span>
            {stats.markedCount > 0 && (
              <>
                {' • '}
                <span className={styles.deleteCount}>{stats.markedCount} marked</span>
              </>
            )}
          </div>
          {hasMore && onLoadMore && stats.rightIndex + 1 >= stats.total && (
            <button
              className={styles.loadMoreButtonInline}
              onClick={onLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? 'Loading...' : 'Load More'}
            </button>
          )}
        </div>
      </div>
      {loading ? (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <div className={styles.loadingText}>Loading assets...</div>
        </div>
      ) : (
        <ImageComparer
          images={images}
          startIndex={startIndex}
          onDelete={onDelete}
          onDeleteComplete={onDeleteComplete}
          onStatsChange={setStats}
        />
      )}
    </div>
  );
}
