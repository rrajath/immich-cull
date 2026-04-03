export interface AppSettings {
  burstGapMinutes: number;
}

const SETTINGS_KEY = 'immich-cull-app-settings';
const DEFAULT_SETTINGS: AppSettings = {
  burstGapMinutes: 30,
};

export const appSettingsService = {
  /**
   * Load app settings from localStorage
   */
  load(): AppSettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (!stored) return DEFAULT_SETTINGS;

      const settings = JSON.parse(stored) as AppSettings;

      // Merge with defaults to handle any new settings
      return {
        ...DEFAULT_SETTINGS,
        ...settings,
      };
    } catch (error) {
      console.error('Failed to load app settings from localStorage:', error);
      return DEFAULT_SETTINGS;
    }
  },

  /**
   * Save app settings to localStorage
   */
  save(settings: AppSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save app settings to localStorage:', error);
      throw new Error('Failed to save app settings');
    }
  },

  /**
   * Clear app settings from localStorage
   */
  clear(): void {
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch (error) {
      console.error('Failed to clear app settings from localStorage:', error);
    }
  },
};
