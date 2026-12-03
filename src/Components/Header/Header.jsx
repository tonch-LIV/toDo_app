import { Anchor, Box, Container, Group } from '@mantine/core';

export default function Header({ view, onNavigate }) {
  function handleNavigate(event, nextView) {
    event.preventDefault();
    onNavigate(nextView);
  }

  return (
    <Box component="header" bg="blue.6" py="sm">
      <Container size="md">
        <nav aria-label="Main navigation">
          <Group gap="md">
            <Anchor
              href="#home"
              c="white"
              underline="never"
              aria-current={view === 'home' ? 'page' : undefined}
              onClick={event => handleNavigate(event, 'home')}
            >
              Home
            </Anchor>

            <Anchor
              href="#settings"
              c="white"
              underline="never"
              aria-current={view === 'settings' ? 'page' : undefined}
              onClick={event => handleNavigate(event, 'settings')}
            >
              Settings
            </Anchor>
          </Group>
        </nav>
      </Container>
    </Box>
  );
}