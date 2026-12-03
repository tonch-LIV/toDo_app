import { useEffect, useState } from 'react';
import { SettingsContext } from './SettingsContext';

const STORAGE_KEY = 'todo-settings';

const DEFAULT_SETTINGS = {
  itemsPerPage: 3,
  showCompleted: false,
  sortBy: 'difficulty',
};

function isValidSettings(value) {
  return value !== null
    && typeof value === 'object'
    && Number.isInteger(value.itemsPerPage)
    && value.itemsPerPage > 0
    && typeof value.showCompleted === 'boolean'
    && typeof value.sortBy === 'string';
}

export default function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) return;

      const saved = JSON.parse(stored);
      if (!isValidSettings(saved)) return;

      // eslint-disable-next-line react-hooks/set-state-in-effect -- Lab 32 requires restoring preferences in a mount effect.
      setSettings({
        itemsPerPage: saved.itemsPerPage,
        showCompleted: saved.showCompleted,
        sortBy: saved.sortBy,
      });
    } catch {
      // Keep defaults if saved preferences cannot be read.
    }
  }, []);

  function saveSettings(updates) {
    const nextSettings = {
      ...settings,
      ...updates,
    };

    if (!isValidSettings(nextSettings)) return;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    setSettings(nextSettings);
  }

  return (
    <SettingsContext.Provider value={{ ...settings, saveSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}