import { useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ImageGroup, ImageItem } from '../types';
import { groupImagesByTime } from '../utils/burstGrouping';
import { appSettingsService } from '../services/appSettingsService';
import styles from './GroupsView.module.css';

interface GroupsViewProps {
  groups: ImageGroup[];
}

export function GroupsView({ groups: defaultGroups }: GroupsViewProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const appSettings = appSettingsService.load();

  // Check if images were passed via location state
  const stateImages = location.state?.images as ImageItem[] | undefined;

  // Create groups from state images if provided, otherwise use default groups
  const groups = useMemo(() => {
    if (stateImages && stateImages.length > 0) {
      return groupImagesByTime(stateImages, appSettings.burstGapMinutes);
    }
    return defaultGroups;
  }, [stateImages, defaultGroups, appSettings.burstGapMinutes]);

  // Filter to only show groups with more than 1 image
  const filteredGroups = useMemo(() => {
    return groups.filter(group => group.images.length > 1);
  }, [groups]);

  const handleGroupClick = (groupId: string) => {
    navigate(`/library?groupId=${groupId}`);
  };

  const handleBackClick = () => {
    // If we have state images, go back in history (came from Library or Album detail)
    // Otherwise go to home
    if (stateImages) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  // Handle Esc key to go back
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (stateImages) {
          navigate(-1);
        } else {
          navigate('/');
        }
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [navigate, stateImages]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.backButton} onClick={handleBackClick}>
          ← Back
        </button>
        <h1 className={styles.title}>Photo Groups</h1>
        <div className={styles.stats}>
          {filteredGroups.length} {filteredGroups.length === 1 ? 'group' : 'groups'} •{' '}
          {filteredGroups.reduce((sum, g) => sum + g.images.length, 0)} photos
        </div>
      </header>

      {filteredGroups.length === 0 ? (
        <div className={styles.empty}>
          <p>No photo groups found</p>
          <p className={styles.emptySubtext}>Groups with only 1 photo are hidden</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredGroups.map((group) => (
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
