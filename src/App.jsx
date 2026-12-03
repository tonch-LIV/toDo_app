import { useState } from 'react';
import { Container } from '@mantine/core';
import Header from './Components/Header/Header';
import Todo from './Components/Todo';
import SettingsForm from './Components/SettingsForm/SettingsForm';
import Footer from './Components/Footer/Footer';

export default function App() {
  const [view, setView] = useState('home');

  return (
    <>
      <Header view={view} onNavigate={setView} />

      <Container component="main" size="md" py="lg">
        <div hidden={view !== 'home'}>
          <Todo />
        </div>

        {view === 'settings' && <SettingsForm />}
      </Container>

      <Footer />
    </>
  );
}