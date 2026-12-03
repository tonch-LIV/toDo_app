import { useContext, useState } from 'react';
import { Box, Container, Paper, Stack, Text, Title } from '@mantine/core';
import { AuthContext } from './Context/Auth/AuthContext';
import Auth from './Components/Auth/Auth';
import Login from './Components/Login/Login';
import Header from './Components/Header/Header';
import Todo from './Components/Todo';
import SettingsForm from './Components/SettingsForm/SettingsForm';
import Footer from './Components/Footer/Footer';

export default function App() {
  const [view, setView] = useState('home');
  const { loggedIn } = useContext(AuthContext);

  return (
    <Box
      bg="gray.0"
      mih="100vh"
      style={{ display: 'flex', flexDirection: 'column' }}
    >
      <Header view={view} onNavigate={setView} />

      <Container
        component="main"
        size="lg"
        w="100%"
        py="xl"
        style={{ flex: 1 }}
      >
        {!loggedIn && (
          <Paper withBorder radius="lg" shadow="xs" p="xl" maw={440} mx="auto">
            <Stack gap="lg">
              <div>
                <Title order={1} size="h2">
                  Your workspace starts here
                </Title>
                <Text c="dimmed" mt="xs">
                  Log in or create an account to get started.
                </Text>
              </div>

              <Login />
            </Stack>
          </Paper>
        )}

        <div hidden={view !== 'home'}>
          <Todo />
        </div>

        <Auth>
          {view === 'settings' && <SettingsForm />}
        </Auth>
      </Container>

      <Footer />
    </Box>
  );
}