import '@mantine/core/styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';

import App from './App';
import AuthProvider from './Context/Auth/Auth';
import SettingsProvider from './Context/Settings/Settings';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider theme={{ primaryColor: 'indigo', defaultRadius: 'md' }}>
      <AuthProvider>
        <SettingsProvider>
          <App />
        </SettingsProvider>
      </AuthProvider>
    </MantineProvider>
  </StrictMode>
);