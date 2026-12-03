import {
  Box, Container, Divider, Paper, Stack, Text, Title,
} from '@mantine/core';
import Auth from '../src/Components/Auth/Auth';
import Login from '../src/Components/Login/Login';

export default function AuthPractice() {
  return (
    <Box bg="gray.0" mih="100vh" py="xl">
      <Container size="sm">
        <Stack gap="lg">
          <div>
            <Text size="sm" c="indigo" fw={600}>
              TODO WORKSPACE
            </Text>
            <Title order={1} mt="xs">
              Authentication practice
            </Title>
            <Text c="dimmed" mt="sm">
              Sign in to explore the permissions assigned to each account.
            </Text>
          </div>

          <Paper withBorder radius="lg" shadow="xs" p="xl">
            <Login />
          </Paper>

          <Paper withBorder radius="lg" p="xl">
            <Stack gap="sm">
              <Title order={2} size="h4">
                Accessible content
              </Title>

              <Text>Public content is always visible.</Text>

              <Divider />

              <Auth>
                <Text>Signed-in content is visible.</Text>
              </Auth>

              <Auth capability="read">
                <Text>Read permission granted.</Text>
              </Auth>

              <Auth capability="create">
                <Text>Create permission granted.</Text>
              </Auth>

              <Auth capability="update">
                <Text>Update permission granted.</Text>
              </Auth>

              <Auth capability="delete">
                <Text>Delete permission granted.</Text>
              </Auth>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
}