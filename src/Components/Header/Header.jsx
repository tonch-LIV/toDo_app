import { Anchor, Box, Container } from '@mantine/core';

export default function Header() {
  return (
    <Box component="header" bg="blue.6" py="sm">
      <Container size="md">
        <Anchor href="/" c="white" underline="never">
          Home
        </Anchor>
      </Container>
    </Box>
  );
}