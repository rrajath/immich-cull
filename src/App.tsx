import { useState, useRef, useMemo, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { imageSource } from './services/imageSource';
import { ImmichService, ImmichAlbum } from './services/immichService';
import { configService } from './services/configService';
import { appSettingsService, AppSettings } from './services/appSettingsService';
import { groupImagesByTime } from './utils/burstGrouping';
import { ImageItem, ImageGroup } from './types';
import { HomePage } from './pages/HomePage';
import { GroupsView } from './pages/GroupsView';
import { LibraryPage } from './pages/LibraryPage';
import { AlbumsListView } from './pages/AlbumsListView';
import { AlbumDetailView } from './pages/AlbumDetailView';
import { SettingsModal, ImmichConfig } from './components/SettingsModal';
import { Notification } from './components/Notification';
import { KeyboardHelp } from './components/KeyboardHelp';
import styles from './App.module.css';

interface NotificationState {
  message: string;
  type: 'success' | 'error' | 'info';
}

function AlbumDetailViewWrapper({
  images,
  albums,
  loading,
  getThumbnailUrl,
  onLoadMore,
  onLoadAll,
  hasMore,
  loadingMore,
  loadingAll,
}: {
  images: ImageItem[];
  albums: ImmichAlbum[];
  loading: boolean;
  getThumbnailUrl: (assetId: string) => Promise<string>;
  onLoadMore: () => void;
  onLoadAll: () => void;
  hasMore: boolean;
  loadingMore: boolean;
  loadingAll: boolean;
}) {
  const { albumId } = useParams();
  const album = albums.find((a) => a.id === albumId);

  return (
    <AlbumDetailView
      images={images}
      albumName={album?.albumName}
      totalCount={album?.assetCount}
      loading={loading}
      getThumbnailUrl={getThumbnailUrl}
      onLoadMore={onLoadMore}
      onLoadAll={onLoadAll}
      hasMore={hasMore}
      loadingMore={loadingMore}
      loadingAll={loadingAll}
    />
  );
}

function AppContent() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [appSettings, setAppSettings] = useState<AppSettings>(appSettingsService.load());
  const [showSettings, setShowSettings] = useState(false);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [immichConfig, setImmichConfig] = useState<ImmichConfig | null>(null);
  const [immichService, setImmichService] = useState<ImmichService | null>(null);
  const [albums, setAlbums] = useState<ImmichAlbum[]>([]);
  const [notification, setNotification] = useState<NotificationState | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  // Date range state for Library view (7-day windows going backwards)
  const [libraryDateRange, setLibraryDateRange] = useState<{
    createdAfter: Date;
    createdBefore: Date;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = window.location;

  // Load Immich config on mount
  useEffect(() => {
    const config = configService.load();
    if (config) {
      setImmichConfig(config);
      const service = new ImmichService(config);
      setImmichService(service);
    }
  }, []);

  // Load albums when Immich is configured
  useEffect(() => {
    if (immichService) {
      loadAlbums();
    }
  }, [immichService]);

  // Load library assets when navigating to /library (without albumId)
  useEffect(() => {
    const isLibraryRoute = window.location.pathname === '/library';
    const hasAlbumId = searchParams.get('albumId');
    const hasStartIndex = searchParams.get('startIndex');

    // Only load library assets if:
    // 1. We're on /library route
    // 2. No albumId in query (not viewing an album)
    // 3. No startIndex (not in comparison view)
    // 4. Images are empty (haven't loaded yet)
    // 5. Immich is configured
    if (isLibraryRoute && !hasAlbumId && !hasStartIndex && images.length === 0 && immichService) {
      loadLibraryAssetsByDateRange();
    }
  }, [window.location.pathname, searchParams, immichService]);

  // Load album assets when albumId changes
  useEffect(() => {
    const albumId = searchParams.get('albumId');
    // Extract albumId from URL path if present (for /albums/:albumId route)
    const pathAlbumId = window.location.pathname.match(/\/albums\/([^\/]+)/)?.[1];
    const actualAlbumId = albumId || pathAlbumId;

    if (immichService && actualAlbumId) {
      // Clear images immediately to prevent showing old album images
      setImages([]);
      setCurrentPage(1);
      setHasMore(false);
      loadImmichAssets(1, actualAlbumId);
    }
  }, [searchParams.get('albumId'), window.location.pathname, immichService]);

  const loadAlbums = async () => {
    if (!immichService) return;

    try {
      const fetchedAlbums = await immichService.getAlbums();
      setAlbums(fetchedAlbums);
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : 'Failed to load albums',
        'error'
      );
    }
  };

  const loadImmichAssets = async (page: number, specificAlbumId?: string, customPageSize?: number) => {
    if (!immichService) return;

    const albumId = specificAlbumId || searchParams.get('albumId');
    // Use 20 for albums, 50 for library by default, or custom page size
    const pageSize = customPageSize || (albumId ? 20 : 50);

    try {
      // Set loading state based on whether it's initial load or loading more
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      let result;
      if (albumId) {
        result = await immichService.getAlbumAssets(albumId, page, pageSize);
      } else {
        result = await immichService.getAllAssets(page, pageSize);
      }

      const newImages = await immichService.assetsToImageItems(result.assets);

      if (page === 1) {
        setImages(newImages);
      } else {
        setImages((prev) => [...prev, ...newImages]);
      }

      setHasMore(result.hasMore);
      setCurrentPage(page);
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : 'Failed to load assets',
        'error'
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  /**
   * Load library assets by date range (7-day windows)
   * Initial load: last 7 days
   * Subsequent loads: next 7 days backwards
   */
  const loadLibraryAssetsByDateRange = async (isLoadMore = false) => {
    if (!immichService) return;

    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      let createdBefore: Date;
      let createdAfter: Date;

      if (isLoadMore && libraryDateRange) {
        // Load next 7 days backwards
        createdBefore = libraryDateRange.createdAfter;
        createdAfter = new Date(createdBefore);
        createdAfter.setDate(createdAfter.getDate() - 7);
      } else {
        // Initial load: last 7 days
        createdBefore = new Date();
        createdAfter = new Date();
        createdAfter.setDate(createdAfter.getDate() - 7);
      }

      const result = await immichService.searchAssetsByDateRange(
        createdAfter.toISOString(),
        createdBefore.toISOString()
      );

      const newImages = await immichService.assetsToImageItems(result.assets);

      if (isLoadMore) {
        setImages((prev) => [...prev, ...newImages]);
        showNotification(
          `Loaded ${result.count} ${result.count === 1 ? 'photo' : 'photos'} from ${createdAfter.toLocaleDateString()} to ${createdBefore.toLocaleDateString()}`,
          'info'
        );
      } else {
        setImages(newImages);
        showNotification(
          `Loaded ${result.count} ${result.count === 1 ? 'photo' : 'photos'} from the last 7 days`,
          'info'
        );
      }

      // Update date range for next load
      setLibraryDateRange({ createdAfter, createdBefore });

      // Always set hasMore to true for Library (can keep loading older photos)
      setHasMore(true);
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : 'Failed to load library assets',
        'error'
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    const albumId = searchParams.get('albumId');
    const pathAlbumId = window.location.pathname.match(/\/albums\/([^\/]+)/)?.[1];
    const actualAlbumId = albumId || pathAlbumId;

    if (!loadingMore && hasMore) {
      if (actualAlbumId) {
        // Album view: use page-based pagination
        loadImmichAssets(currentPage + 1, actualAlbumId);
      } else {
        // Library view: use date-based pagination
        loadLibraryAssetsByDateRange(true);
      }
    }
  };

  const handleLoadAll = async () => {
    if (!immichService || !hasMore || loadingAll) return;

    const albumId = searchParams.get('albumId');
    const pathAlbumId = window.location.pathname.match(/\/albums\/([^\/]+)/)?.[1];
    const actualAlbumId = albumId || pathAlbumId;

    if (!actualAlbumId) return;

    try {
      setLoadingAll(true);

      // Load ALL remaining assets from the album
      const allAssets = await immichService.getAllAlbumAssets(actualAlbumId);
      const allImages = await immichService.assetsToImageItems(allAssets);

      setImages(allImages);
      setHasMore(false);

      showNotification(`Loaded all ${allImages.length} photos`, 'success');
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : 'Failed to load all assets',
        'error'
      );
    } finally {
      setLoadingAll(false);
    }
  };

  // Group images by time
  const groups: ImageGroup[] = useMemo(() => {
    return groupImagesByTime(images, appSettings.burstGapMinutes);
  }, [images, appSettings.burstGapMinutes]);

  // Get images for current group/album
  const currentGroupImages = useMemo(() => {
    const groupId = searchParams.get('groupId');
    const albumId = searchParams.get('albumId');

    if (albumId) {
      // For albums, return all images (they're already filtered by album)
      return images;
    }

    if (groupId) {
      const group = groups.find((g) => g.id === groupId);
      return group ? group.images : images;
    }

    return images;
  }, [searchParams, groups, images]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const loadedImages = await imageSource.loadImages(fileArray);
    setImages(loadedImages);

    navigate('/library');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const handleUploadClick = () => {
    if (immichConfig) {
      // In Immich mode, reload assets
      setImages([]);
      setCurrentPage(1);
      loadImmichAssets(1);
    } else {
      // In local mode, open file picker
      fileInputRef.current?.click();
    }
  };

  const handleDropzoneClick = () => {
    fileInputRef.current?.click();
  };

  const handleNavigateToLibrary = () => {
    // Reset to library view with last 7 days
    setImages([]);
    setLibraryDateRange(null);
    setHasMore(false);
    setCurrentPage(1);

    // Navigate to clean /library URL (explicitly clear query params)
    navigate({ pathname: '/library', search: '' }, { replace: true });

    // Load library assets if Immich is configured
    if (immichConfig) {
      loadLibraryAssetsByDateRange();
    }
  };

  const handleSettingsSave = (config: ImmichConfig, settings: AppSettings) => {
    configService.save(config);
    setImmichConfig(config);
    const service = new ImmichService(config);
    setImmichService(service);

    appSettingsService.save(settings);
    setAppSettings(settings);

    setShowSettings(false);
    setImages([]);
    setCurrentPage(1);
    showNotification('Settings saved successfully', 'success');

    // Navigate to home page
    navigate('/');
  };

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
  };

  const handleDelete = async (imageIds: string[]) => {
    if (!immichService) return;

    try {
      await immichService.moveToTrash(imageIds);
    } catch (error) {
      showNotification(
        error instanceof Error ? error.message : 'Failed to move assets to trash',
        'error'
      );
      throw error; // Re-throw so useImageComparer knows it failed
    }
  };

  const handleDeleteComplete = (count: number) => {
    showNotification(`${count} ${count === 1 ? 'asset' : 'assets'} moved to trash`, 'success');
  };

  const hasContent = images.length > 0 || immichConfig !== null;

  // Global keyboard shortcut for help (? key)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input field
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === '?' && hasContent) {
        e.preventDefault();
        setShowKeyboardHelp(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasContent]);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logo} onClick={() => navigate('/')}>
          <div className={styles.logoIcon}>IC</div>
          <h1 className={styles.logoText}>
            Immich<span>Cull</span>
          </h1>
        </div>
        <div className={styles.headerActions}>
          {hasContent && (
            <>
              <button className={styles.navButton} onClick={() => navigate('/')}>
                Home
              </button>
              <button
                className={styles.navButton}
                onClick={handleNavigateToLibrary}
              >
                Library
              </button>
              <button className={styles.navButton} onClick={() => navigate('/groups')}>
                Groups
              </button>
              {immichConfig && (
                <button className={styles.navButton} onClick={() => navigate('/albums')}>
                  Albums
                </button>
              )}
            </>
          )}
          <button className={styles.settingsButton} onClick={() => setShowSettings(true)}>
            ⚙️
          </button>
          {!immichConfig && (
            <button className={styles.uploadButton} onClick={handleUploadClick}>
              Load Images
            </button>
          )}
        </div>
      </header>

      {!hasContent ? (
        <div className={styles.dropzone}>
          <div
            className={`${styles.dropzoneInner} ${isDragging ? styles.dragOver : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={handleDropzoneClick}
          >
            <div className={styles.dropzoneIcon}>📷</div>
            <h2 className={styles.dropzoneTitle}>Drop Your Photos Here</h2>
            <p className={styles.dropzoneDescription}>
              Drag and drop your images or <strong>click to browse</strong>
              <br />
              {immichConfig
                ? 'Or configure Immich in settings to browse your library'
                : 'Compare side-by-side and cull with precision'}
            </p>
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/" element={<HomePage immichConfigured={immichConfig !== null} onNavigateToLibrary={handleNavigateToLibrary} />} />
          <Route
            path="/library"
            element={
              <LibraryPage
                images={currentGroupImages}
                hasMore={hasMore}
                onLoadMore={handleLoadMore}
                loadingMore={loadingMore}
                loading={loading}
                onDelete={immichService ? handleDelete : undefined}
                onDeleteComplete={immichService ? handleDeleteComplete : undefined}
                getThumbnailUrl={immichService ? (id) => immichService.getAssetThumbnailUrl(id) : undefined}
              />
            }
          />
          <Route path="/groups" element={<GroupsView groups={groups} />} />
          {immichConfig && immichService && (
            <>
              <Route
                path="/albums"
                element={
                  <AlbumsListView
                    albums={albums}
                    getThumbnailUrl={(id) => immichService.getAssetThumbnailUrl(id)}
                  />
                }
              />
              <Route
                path="/albums/:albumId"
                element={
                  <AlbumDetailViewWrapper
                    images={currentGroupImages}
                    albums={albums}
                    loading={loading}
                    getThumbnailUrl={(id) => immichService.getAssetThumbnailUrl(id)}
                    onLoadMore={handleLoadMore}
                    onLoadAll={handleLoadAll}
                    hasMore={hasMore}
                    loadingMore={loadingMore}
                    loadingAll={loadingAll}
                  />
                }
              />
            </>
          )}
        </Routes>
      )}

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileInput}
        style={{ display: 'none' }}
      />

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onSave={handleSettingsSave}
          initialConfig={immichConfig || undefined}
          initialSettings={appSettings}
        />
      )}

      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}

      {showKeyboardHelp && (
        <KeyboardHelp onClose={() => setShowKeyboardHelp(false)} />
      )}

      {hasContent && (
        <button
          className={styles.helpButton}
          onClick={() => setShowKeyboardHelp(true)}
          title="Keyboard shortcuts (press ?)"
        >
          ?
        </button>
      )}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
