import { useState } from 'react';
import styles from './SettingsModal.module.css';

interface SettingsModalProps {
  onClose: () => void;
  onSave: (config: ImmichConfig) => void;
  initialConfig?: ImmichConfig;
}

export interface ImmichConfig {
  url: string;
  apiKey: string;
}

export function SettingsModal({ onClose, onSave, initialConfig }: SettingsModalProps) {
  const [url, setUrl] = useState(initialConfig?.url || '');
  const [apiKey, setApiKey] = useState(initialConfig?.apiKey || '');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleTest = async () => {
    if (!url || !apiKey) {
      setTestResult('error');
      setErrorMessage('Please enter both URL and API key');
      return;
    }

    setTesting(true);
    setTestResult(null);
    setErrorMessage('');

    try {
      // Test connection by calling the server info endpoint
      // Try multiple endpoints to find one that works
      let response = await fetch(`${url}/api/server-info/ping`, {
        headers: {
          'x-api-key': apiKey,
          'Accept': 'application/json',
        },
      });

      // If ping endpoint doesn't exist, try the my-user endpoint which is guaranteed to exist
      if (!response.ok) {
        response = await fetch(`${url}/api/users/me`, {
          headers: {
            'x-api-key': apiKey,
            'Accept': 'application/json',
          },
        });
      }

      if (response.ok) {
        setTestResult('success');
      } else {
        setTestResult('error');
        if (response.status === 401) {
          setErrorMessage('Invalid API key');
        } else {
          setErrorMessage(`Connection failed: ${response.status} ${response.statusText}`);
        }
      }
    } catch (error) {
      setTestResult('error');
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          setErrorMessage('Cannot connect to server. Check URL and CORS settings.');
        } else {
          setErrorMessage(error.message);
        }
      } else {
        setErrorMessage('Connection failed');
      }
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    if (!url || !apiKey) {
      setTestResult('error');
      setErrorMessage('Please enter both URL and API key');
      return;
    }

    onSave({ url, apiKey });
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Immich Settings</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.content}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="immich-url">
              Immich Server URL
            </label>
            <input
              id="immich-url"
              type="text"
              className={styles.input}
              placeholder="https://immich.example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <p className={styles.hint}>Enter your Immich server address (including http:// or https://)</p>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="api-key">
              API Key
            </label>
            <input
              id="api-key"
              type="password"
              className={styles.input}
              placeholder="Enter your Immich API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <p className={styles.hint}>Create an API key in Immich Settings → Account Settings → API Keys</p>
          </div>

          {testResult && (
            <div className={`${styles.testResult} ${styles[testResult]}`}>
              {testResult === 'success' ? (
                <>✓ Connection successful!</>
              ) : (
                <>✗ {errorMessage}</>
              )}
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button
            className={styles.testButton}
            onClick={handleTest}
            disabled={testing}
          >
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
          <p className={styles.corsHint}>
            Note: Connection test may fail due to CORS. You can skip the test and save anyway.
          </p>
          <div className={styles.actions}>
            <button className={styles.cancelButton} onClick={onClose}>
              Cancel
            </button>
            <button
              className={styles.saveButton}
              onClick={handleSave}
              disabled={!url || !apiKey}
            >
              Save Without Testing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
