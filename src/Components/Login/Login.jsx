import { useContext, useState } from 'react';
import {
  Alert, Badge, Button, Group, PasswordInput, Stack, Text, TextInput,
} from '@mantine/core';
import { AuthContext } from '../../Context/Auth/AuthContext';

export default function Login() {
  const { loggedIn, user, error, login, logout } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (login(username, password)) {
      setPassword('');
    }
  }

  if (loggedIn) {
    return (
      <Group justify="space-between">
        <div>
          <Text fw={600}>{user.name}</Text>
          <Badge variant="light" mt="xs">
            {user.role}
          </Badge>
        </div>

        <Button variant="light" onClick={logout}>
          Log out
        </Button>
      </Group>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <TextInput
          label="Username"
          name="username"
          autoComplete="username"
          value={username}
          onChange={event => setUsername(event.currentTarget.value)}
          required
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={event => setPassword(event.currentTarget.value)}
          required
        />

        {error && (
          <Alert color="red" title="Unable to sign in" role="alert">
            {error}
          </Alert>
        )}

        <Button type="submit" fullWidth>
          Log in
        </Button>
      </Stack>
    </form>
  );
}