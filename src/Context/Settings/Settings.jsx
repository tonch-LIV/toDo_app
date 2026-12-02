import { useState } from 'react';
import { SettingsContext } from './SettingsContext';

export default function SettingsProvider({ children }) {
  const [settings] = useState({
    itemsPerPage: 3,
    showCompleted: false,
    sortBy: 'difficulty',
  });

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}