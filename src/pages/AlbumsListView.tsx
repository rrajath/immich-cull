import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImmichAlbum } from '../services/immichService';
import styles from './AlbumsListView.module.css';

interface AlbumsListViewProps {
  albums: ImmichAlbum[];
  getThumbnailUrl: (assetId: string) => Promise<string>;
}

function AlbumThumbnail({ assetId, getThumbnailUrl, alt }: { assetId: string; getThumbnailUrl: (assetId: string) => Promise<string>; alt: string }) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    let objectUrl: string | null = null;

    getThumbnailUrl(assetId)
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
      // Revoke object URL when component unmounts to free memory
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [assetId, getThumbnailUrl]);

  if (error) {
    return <div className={styles.placeholder}>📷</div>;
  }

  if (!thumbnailUrl) {
    return <div className={styles.placeholder}>Loading...</div>;
  }

  return <img src={thumbnailUrl} alt={alt} className={styles.thumbnailImage} />;
}

export function AlbumsListView({ albums, getThumbnailUrl }: AlbumsListViewProps) {
  const navigate = useNavigate();

  const handleAlbumClick = (albumId: string) => {
    navigate(`/albums/${albumId}`);
  };

  const handleBackClick = () => {
    navigate('/');
  };

  // Handle Esc key to go back
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        navigate('/');
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [navigate]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.backButton} onClick={handleBackClick}>
          ← Back
        </button>
        <h1 className={styles.title}>Albums</h1>
        <div className={styles.stats}>
          {albums.length} {albums.length === 1 ? 'album' : 'albums'}
        </div>
      </header>

      {albums.length === 0 ? (
        <div className={styles.empty}>
          <p>No albums found</p>
          <p className={styles.emptySubtext}>Create albums in Immich to get started</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {albums.map((album) => (
            <div
              key={album.id}
              className={styles.albumCard}
              onClick={() => handleAlbumClick(album.id)}
            >
              <div className={styles.thumbnail}>
                {album.albumThumbnailAssetId ? (
                  <AlbumThumbnail
                    assetId={album.albumThumbnailAssetId}
                    getThumbnailUrl={getThumbnailUrl}
                    alt={album.albumName}
                  />
                ) : (
                  <div className={styles.placeholder}>📷</div>
                )}
                <div className={styles.badge}>{album.assetCount}</div>
              </div>
              <div className={styles.albumInfo}>
                <div className={styles.albumName}>{album.albumName}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
