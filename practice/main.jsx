import '@mantine/core/styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import AuthProvider from '../src/Context/Auth/Auth';
import AuthPractice from './AuthPractice';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MantineProvider theme={{ primaryColor: 'indigo', defaultRadius: 'md' }}>
      <AuthProvider>
        <AuthPractice />
      </AuthProvider>
    </MantineProvider>
  </StrictMode>
);