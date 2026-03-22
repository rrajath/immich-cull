import { useState, useRef, useMemo } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useSearchParams } from 'react-router-dom';
import { imageSource } from './services/imageSource';
import { groupImagesByTime } from './utils/burstGrouping';
import { ImageItem, ImageGroup } from './types';
import { HomePage } from './pages/HomePage';
import { GroupsView } from './pages/GroupsView';
import { LibraryPage } from './pages/LibraryPage';
import styles from './App.module.css';

function AppContent() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [burstGapMinutes] = useState(30); // TODO: Add settings UI to configure this
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Group images by time
  const groups: ImageGroup[] = useMemo(() => {
    return groupImagesByTime(images, burstGapMinutes);
  }, [images, burstGapMinutes]);

  // Get images for current group if groupId is in URL
  const currentGroupImages = useMemo(() => {
    const groupId = searchParams.get('groupId');
    if (!groupId) return images;

    const group = groups.find((g) => g.id === groupId);
    return group ? group.images : images;
  }, [searchParams, groups, images]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const loadedImages = await imageSource.loadImages(fileArray);
    setImages(loadedImages);

    // Navigate to library after loading images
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
    fileInputRef.current?.click();
  };

  const handleDropzoneClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>IC</div>
          <h1 className={styles.logoText}>
            Immich<span>Cull</span>
          </h1>
        </div>
        <div className={styles.headerActions}>
          {images.length > 0 && (
            <>
              <button className={styles.navButton} onClick={() => navigate('/library')}>
                Library
              </button>
              <button className={styles.navButton} onClick={() => navigate('/groups')}>
                Groups
              </button>
            </>
          )}
          <button className={styles.uploadButton} onClick={handleUploadClick}>
            Load Images
          </button>
        </div>
      </header>

      {images.length === 0 ? (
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
              Compare side-by-side and cull with precision
            </p>
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage images={currentGroupImages} />} />
          <Route path="/groups" element={<GroupsView groups={groups} />} />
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
