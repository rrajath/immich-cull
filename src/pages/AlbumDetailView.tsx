import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ImageItem } from '../types';
import styles from './AlbumDetailView.module.css';

interface AlbumDetailViewProps {
  images: ImageItem[];
  albumName?: string;
  totalCount?: number;
  loading?: boolean;
  getThumbnailUrl: (assetId: string) => Promise<string>;
  onLoadMore?: () => void;
  onLoadAll?: () => void;
  hasMore?: boolean;
  loadingMore?: boolean;
  loadingAll?: boolean;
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

export function AlbumDetailView({
  images,
  albumName,
  totalCount,
  loading = false,
  getThumbnailUrl,
  onLoadMore,
  onLoadAll,
  hasMore = false,
  loadingMore = false,
  loadingAll = false,
}: AlbumDetailViewProps) {
  const navigate = useNavigate();
  const { albumId } = useParams();

  const handleThumbnailClick = (index: number) => {
    navigate(`/library?albumId=${albumId}&startIndex=${index}`);
  };

  const handleBackToAlbums = () => {
    navigate('/albums');
  };

  const handleGroupAssets = () => {
    navigate('/groups', { state: { images } });
  };

  // Handle Esc key to go back
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        navigate('/albums');
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [navigate]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backButton} onClick={handleBackToAlbums}>
            ← Back
          </button>
          <button className={styles.groupButton} onClick={handleGroupAssets}>
            Group Assets
          </button>
        </div>
        <h1 className={styles.title}>{albumName || 'Album'}</h1>
        <div className={styles.stats}>
          {totalCount ? `${images.length}/${totalCount} images loaded` : `${images.length} ${images.length === 1 ? 'photo' : 'photos'}`}
        </div>
      </header>

      {loading ? (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <div className={styles.loadingText}>Loading photos...</div>
        </div>
      ) : images.length === 0 ? (
        <div className={styles.empty}>
          <p>No photos in this album</p>
        </div>
      ) : (
        <>
          <div className={styles.grid}>
            {images.map((image, index) => (
              <Thumbnail
                key={image.id}
                image={image}
                index={index}
                getThumbnailUrl={getThumbnailUrl}
                onClick={() => handleThumbnailClick(index)}
              />
            ))}
          </div>

          {hasMore && (onLoadMore || onLoadAll) && (
            <div className={styles.loadMoreContainer}>
              {onLoadMore && (
                <button
                  className={styles.loadMoreButton}
                  onClick={onLoadMore}
                  disabled={loadingMore || loadingAll}
                >
                  {loadingMore ? 'Loading...' : 'Load More Photos'}
                </button>
              )}
              {onLoadAll && (
                <button
                  className={styles.loadAllButton}
                  onClick={onLoadAll}
                  disabled={loadingMore || loadingAll}
                >
                  {loadingAll ? 'Loading All...' : 'Load All Photos'}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
