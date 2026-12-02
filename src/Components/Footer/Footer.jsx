import { Container, Text } from '@mantine/core';

export default function Footer() {
  return (
    <Container component="footer" size="md" py="lg">
      <Text size="sm" ta="right">
        Antonio GP @ PDX_ITTP © {new Date().getFullYear()} 
      </Text>
    </Container>
  );
}