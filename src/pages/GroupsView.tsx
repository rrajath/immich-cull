import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImageGroup } from '../types';
import styles from './GroupsView.module.css';

interface GroupsViewProps {
  groups: ImageGroup[];
}

export function GroupsView({ groups }: GroupsViewProps) {
  const navigate = useNavigate();

  const handleGroupClick = (groupId: string) => {
    navigate(`/library?groupId=${groupId}`);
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
        <h1 className={styles.title}>Photo Groups</h1>
        <div className={styles.stats}>
          {groups.length} {groups.length === 1 ? 'group' : 'groups'} •{' '}
          {groups.reduce((sum, g) => sum + g.images.length, 0)} photos
        </div>
      </header>

      {groups.length === 0 ? (
        <div className={styles.empty}>
          <p>No photo groups found</p>
          <p className={styles.emptySubtext}>Upload photos to get started</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {groups.map((group) => (
            <div
              key={group.id}
              className={styles.groupCard}
              onClick={() => handleGroupClick(group.id)}
            >
              <div className={styles.thumbnailStack}>
                {group.images[0] && (
                  <>
                    <img
                      src={group.images[0].url}
                      alt={group.images[0].name}
                      className={styles.thumbnail}
                    />
                    {/* Stack effect layers */}
                    <div className={`${styles.stackLayer} ${styles.layer1}`} />
                    <div className={`${styles.stackLayer} ${styles.layer2}`} />
                  </>
                )}
                <div className={styles.badge}>{group.images.length}</div>
              </div>
              <div className={styles.groupInfo}>
                <div className={styles.date}>{group.date}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
