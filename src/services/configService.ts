import { ImmichConfig } from '../components/SettingsModal';

const CONFIG_KEY = 'immich-cull-config';

export const configService = {
  /**
   * Load Immich configuration from localStorage
   */
  load(): ImmichConfig | null {
    try {
      const stored = localStorage.getItem(CONFIG_KEY);
      if (!stored) return null;

      const config = JSON.parse(stored) as ImmichConfig;

      // Validate config has required fields
      if (!config.url || !config.apiKey) return null;

      return config;
    } catch (error) {
      console.error('Failed to load config from localStorage:', error);
      return null;
    }
  },

  /**
   * Save Immich configuration to localStorage
   */
  save(config: ImmichConfig): void {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    } catch (error) {
      console.error('Failed to save config to localStorage:', error);
      throw new Error('Failed to save configuration');
    }
  },

  /**
   * Clear Immich configuration from localStorage
   */
  clear(): void {
    try {
      localStorage.removeItem(CONFIG_KEY);
    } catch (error) {
      console.error('Failed to clear config from localStorage:', error);
    }
  },

  /**
   * Check if Immich is configured
   */
  isConfigured(): boolean {
    return this.load() !== null;
  },
};
