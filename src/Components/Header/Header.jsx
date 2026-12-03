import { useContext } from 'react';
import { Box, Button, Container, Group, Text } from '@mantine/core';
import { AuthContext } from '../../Context/Auth/AuthContext';
import Login from '../Login/Login';

export default function Header({ view, onNavigate }) {
  const { loggedIn } = useContext(AuthContext);

  function handleNavigate(event, nextView) {
    event.preventDefault();
    onNavigate(nextView);
  }

  return (
    <Box
      component="header"
      bg="white"
      py="md"
      style={{ borderBottom: '1px solid var(--mantine-color-gray-2)' }}
    >
      <Container size="lg">
        <Group justify="space-between" gap="lg">
          <Text fw={700} size="lg">
            To Do Workspace
          </Text>

          {loggedIn && (
            <>
              <Group component="nav" aria-label="Main navigation" gap="xs">
                <Button
                  component="a"
                  href="#home"
                  variant={view === 'home' ? 'light' : 'subtle'}
                  aria-current={view === 'home' ? 'page' : undefined}
                  onClick={event => handleNavigate(event, 'home')}
                >
                  Home
                </Button>

                <Button
                  component="a"
                  href="#settings"
                  variant={view === 'settings' ? 'light' : 'subtle'}
                  aria-current={view === 'settings' ? 'page' : undefined}
                  onClick={event => handleNavigate(event, 'settings')}
                >
                  Settings
                </Button>
              </Group>

              <Login />
            </>
          )}
        </Group>
      </Container>
    </Box>
  );
}