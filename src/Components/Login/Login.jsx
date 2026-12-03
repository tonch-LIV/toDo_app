import { useContext, useState } from 'react';
import {
  Alert, Badge, Button, Group, PasswordInput, Stack, Text, TextInput,
} from '@mantine/core';
import { AuthContext } from '../../Context/Auth/AuthContext';

export default function Login() {
  const {
    loggedIn, user, error, login, register, logout, clearError,
  } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [registering, setRegistering] = useState(false);
  const [formError, setFormError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (registering && password !== confirmation) {
      clearError();
      setFormError('Passwords do not match.');
      return;
    }

    const authenticated = registering
      ? register(username, password)
      : login(username, password);

    if (authenticated) {
      setPassword('');
      setConfirmation('');
    }
  }

  function changeMode() {
    setRegistering(current => !current);
    setPassword('');
    setConfirmation('');
    setFormError('');
    clearError();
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

  const message = formError || error;

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        {registering && (
          <Text size="sm" c="dimmed">
            New accounts can view tasks and are saved in this browser.
          </Text>
        )}

        <TextInput
          label="Username"
          name="username"
          autoComplete="username"
          description={registering
            ? '3–30 letters, numbers, underscores, or hyphens.'
            : undefined}
          value={username}
          onChange={event => setUsername(event.currentTarget.value)}
          required
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete={registering ? 'new-password' : 'current-password'}
          minLength={registering ? 8 : undefined}
          value={password}
          onChange={event => setPassword(event.currentTarget.value)}
          required
        />

        {registering && (
          <PasswordInput
            label="Confirm Password"
            name="confirmation"
            autoComplete="new-password"
            minLength={8}
            value={confirmation}
            onChange={event => setConfirmation(event.currentTarget.value)}
            required
          />
        )}

        {message && (
          <Alert
            color="red"
            title={registering
              ? 'Unable to create account'
              : 'Unable to sign in'}
            role="alert"
          >
            {message}
          </Alert>
        )}

        <Button type="submit" fullWidth>
          {registering ? 'Create account' : 'Log in'}
        </Button>

        <Button type="button" variant="subtle" onClick={changeMode}>
          {registering ? 'Back to login' : 'Create an account'}
        </Button>
      </Stack>
    </form>
  );
}