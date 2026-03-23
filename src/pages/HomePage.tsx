import { useNavigate } from 'react-router-dom';
import styles from './HomePage.module.css';

interface HomePageProps {
  immichConfigured?: boolean;
  onNavigateToLibrary?: () => void;
}

export function HomePage({ immichConfigured = false, onNavigateToLibrary }: HomePageProps) {
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Immich Cull</h1>
        <p className={styles.subtitle}>Photo culling made simple</p>
      </header>

      <div className={styles.optionsContainer}>
        <button
          className={`${styles.option} ${styles.library}`}
          onClick={() => {
            if (onNavigateToLibrary) {
              onNavigateToLibrary();
            } else {
              navigate('/library');
            }
          }}
        >
          <div className={styles.icon}>📚</div>
          <h2 className={styles.optionTitle}>Library</h2>
          <p className={styles.optionDescription}>
            {immichConfigured
              ? 'Browse and compare all assets from Immich'
              : 'Browse and compare all photos side-by-side'}
          </p>
        </button>

        <button
          className={`${styles.option} ${styles.groups}`}
          onClick={() => navigate('/groups')}
        >
          <div className={styles.icon}>📸</div>
          <h2 className={styles.optionTitle}>Groups</h2>
          <p className={styles.optionDescription}>
            {immichConfigured
              ? 'View assets grouped by time'
              : 'View photos grouped by time'}
          </p>
        </button>

        {immichConfigured && (
          <button
            className={`${styles.option} ${styles.albums}`}
            onClick={() => navigate('/albums')}
          >
            <div className={styles.icon}>🎞️</div>
            <h2 className={styles.optionTitle}>Albums</h2>
            <p className={styles.optionDescription}>
              Browse and cull photos by album
            </p>
          </button>
        )}
      </div>
    </div>
  );
}
