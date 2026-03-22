import { useNavigate } from 'react-router-dom';
import { ImmichAlbum } from '../services/immichService';
import styles from './AlbumsListView.module.css';

interface AlbumsListViewProps {
  albums: ImmichAlbum[];
  getThumbnailUrl: (assetId: string) => string;
}

export function AlbumsListView({ albums, getThumbnailUrl }: AlbumsListViewProps) {
  const navigate = useNavigate();

  const handleAlbumClick = (albumId: string) => {
    navigate(`/library?albumId=${albumId}`);
  };

  const handleBackClick = () => {
    navigate('/');
  };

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
                  <img
                    src={getThumbnailUrl(album.albumThumbnailAssetId)}
                    alt={album.albumName}
                    className={styles.thumbnailImage}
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
