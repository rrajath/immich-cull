import { useSearchParams, useNavigate } from 'react-router-dom';
import { ImageComparer } from '../components/ImageComparer';
import { ImageItem } from '../types';
import styles from './LibraryPage.module.css';

interface LibraryPageProps {
  images: ImageItem[];
  groupId?: string | null;
}

export function LibraryPage({ images, groupId }: LibraryPageProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeGroupId = groupId || searchParams.get('groupId');

  const handleBackToGroups = () => {
    navigate('/groups');
  };

  return (
    <div className={styles.container}>
      {activeGroupId && (
        <div className={styles.groupNav}>
          <button className={styles.backButton} onClick={handleBackToGroups}>
            ← Back to Groups
          </button>
          <div className={styles.groupLabel}>Viewing Group</div>
        </div>
      )}
      <ImageComparer images={images} />
    </div>
  );
}
