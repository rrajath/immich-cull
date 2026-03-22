import { useNavigate } from 'react-router-dom';
import styles from './HomePage.module.css';

export function HomePage() {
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
          onClick={() => navigate('/library')}
        >
          <div className={styles.icon}>📚</div>
          <h2 className={styles.optionTitle}>Library</h2>
          <p className={styles.optionDescription}>
            Browse and compare all photos side-by-side
          </p>
        </button>

        <button
          className={`${styles.option} ${styles.groups}`}
          onClick={() => navigate('/groups')}
        >
          <div className={styles.icon}>📸</div>
          <h2 className={styles.optionTitle}>Groups</h2>
          <p className={styles.optionDescription}>
            View photos grouped by time
          </p>
        </button>
      </div>
    </div>
  );
}
