import { useState, useEffect } from 'react';
import { AppSettings } from '../services/appSettingsService';
import styles from './SettingsModal.module.css';

interface SettingsModalProps {
  onClose: () => void;
  onSave: (config: ImmichConfig, settings: AppSettings) => void;
  initialConfig?: ImmichConfig;
  initialSettings: AppSettings;
}

export interface ImmichConfig {
  url: string;
  apiKey: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

type TabType = 'connection' | 'assetConfig';

export function SettingsModal({ onClose, onSave, initialConfig, initialSettings }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('connection');
  const [url, setUrl] = useState(initialConfig?.url || "");
  const [apiKey, setApiKey] = useState(initialConfig?.apiKey || "");
  const [burstGapMinutes, setBurstGapMinutes] = useState(initialSettings.burstGapMinutes);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [storageUsage, setStorageUsage] = useState<{ usage: number; quota: number } | null>(null);
  const [clearing, setClearing] = useState(false);

  // Estimate storage usage on mount
  useEffect(() => {
    const estimateStorage = async () => {
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        setStorageUsage({
          usage: estimate.usage || 0,
          quota: estimate.quota || 0,
        });
      }
    };
    estimateStorage();
  }, []);

  const handleClearCache = async () => {
    setClearing(true);
    try {
      // Clear Cache API storage
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }

      // Clear localStorage
      localStorage.clear();

      // Re-estimate storage
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        setStorageUsage({
          usage: estimate.usage || 0,
          quota: estimate.quota || 0,
        });
      }

      // Show instructions for clearing HTTP cache
      alert(
        'Cache cleared!\n\n' +
        'To fully clear the browser HTTP cache:\n\n' +
        'Chrome/Edge: Press Cmd+Shift+Delete (Mac) or Ctrl+Shift+Delete (Windows)\n' +
        'Select "Cached images and files" and click "Clear data"\n\n' +
        'Firefox: Press Cmd+Shift+Delete (Mac) or Ctrl+Shift+Delete (Windows)\n' +
        'Check "Cache" and click "Clear Now"\n\n' +
        'Note: You will need to re-enter your Immich settings after clearing.'
      );

      // Close modal since settings were cleared
      onClose();
    } catch (error) {
      console.error('Failed to clear cache:', error);
      alert('Failed to clear cache. See console for details.');
    } finally {
      setClearing(false);
    }
  };

  const handleTest = async () => {
    if (!url || !apiKey) {
      setTestResult("error");
      setErrorMessage("Please enter both URL and API key");
      return;
    }

    setTesting(true);
    setTestResult(null);
    setErrorMessage("");

    try {
      // Test connection by calling the server ping endpoint
      // In development, use relative URL to leverage Vite proxy (avoids CORS)
      const testUrl = import.meta.env.DEV ? '/api/server/ping' : `${url}/api/server/ping`;
      const response = await fetch(testUrl, {
        headers: {
          "x-api-key": apiKey,
          "Accept": "application/json",
        },
      });

      if (response.ok) {
        setTestResult("success");
      } else {
        setTestResult("error");
        if (response.status === 401) {
          setErrorMessage("Invalid API key");
        } else {
          setErrorMessage(`Connection failed: ${response.status} ${response.statusText}`);
        }
      }
    } catch (error) {
      setTestResult("error");
      if (error instanceof Error) {
        if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
          setErrorMessage("Cannot connect to server. Check URL and CORS settings.");
        } else {
          setErrorMessage(error.message);
        }
      } else {
        setErrorMessage("Connection failed");
      }
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    if (!url || !apiKey) {
      setTestResult("error");
      setErrorMessage("Please enter both URL and API key");
      return;
    }

    onSave({ url, apiKey }, { burstGapMinutes });
  };

  const handleSaveAppSettings = () => {
    // For Asset Config tab, we only save app settings
    // Use existing Immich config or empty values
    const config = initialConfig || { url: '', apiKey: '' };
    onSave(config, { burstGapMinutes });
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
          <h2 className={styles.title}>Settings</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'connection' ? styles.active : ''}`}
            onClick={() => setActiveTab('connection')}
          >
            Connection
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'assetConfig' ? styles.active : ''}`}
            onClick={() => setActiveTab('assetConfig')}
          >
            Asset Config
          </button>
        </div>

        <div className={styles.content}>
          {activeTab === 'connection' && (
            <>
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
            </>
          )}

          {activeTab === 'assetConfig' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="burst-gap">
                Burst Gap Threshold (minutes)
              </label>
              <input
                id="burst-gap"
                type="number"
                min="1"
                max="1440"
                className={styles.input}
                placeholder="30"
                value={burstGapMinutes}
                onChange={(e) => setBurstGapMinutes(parseInt(e.target.value) || 30)}
              />
              <p className={styles.hint}>
                Photos taken within this time window will be grouped together as a burst.
                Default is 30 minutes.
              </p>
            </div>
          )}
        </div>

        {activeTab === 'connection' && (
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

            {storageUsage && (
              <div className={styles.storageInfo}>
                <div className={styles.storageLabel}>Storage Usage:</div>
                <div className={styles.storageText}>
                  {formatBytes(storageUsage.usage)} / {formatBytes(storageUsage.quota)} used
                  {storageUsage.quota > 0 && (
                    <span className={styles.storagePercent}>
                      {' '}({Math.round((storageUsage.usage / storageUsage.quota) * 100)}%)
                    </span>
                  )}
                </div>
                <button
                  className={styles.clearButton}
                  onClick={handleClearCache}
                  disabled={clearing}
                >
                  {clearing ? 'Clearing...' : 'Clear Cache & Settings'}
                </button>
              </div>
            )}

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
        )}

        {activeTab === 'assetConfig' && (
          <div className={styles.footer}>
            <div className={styles.actions}>
              <button className={styles.cancelButton} onClick={onClose}>
                Cancel
              </button>
              <button
                className={styles.saveButton}
                onClick={handleSaveAppSettings}
              >
                Save Settings
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
