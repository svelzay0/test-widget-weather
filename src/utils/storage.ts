import type { WidgetConfig, CityConfig } from '@/types';

const STORAGE_KEY = 'weather-widget-config';

export function loadConfig(): WidgetConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : { cities: [] };
  } catch (error) {
    console.error('Error loading config:', error);
    return { cities: [] };
  }
}

export function saveConfig(config: WidgetConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('Error saving config:', error);
  }
}

export function getCities(): CityConfig[] {
  return loadConfig().cities || [];
}

export function saveCities(cities: CityConfig[]): void {
  saveConfig({ cities });
}

