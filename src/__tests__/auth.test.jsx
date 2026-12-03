import { StrictMode, useContext } from 'react';
import {
  afterEach, beforeEach, describe, expect, jest, test,
} from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import Cookies from 'js-cookie';
import App from '../App';
import Auth from '../Components/Auth/Auth';
import AuthProvider from '../Context/Auth/Auth';
import { AuthContext } from '../Context/Auth/AuthContext';
import { demoUsers } from '../Context/Auth/demoUsers';
import SettingsProvider from '../Context/Settings/Settings';

jest.mock('uuid', () => {
  let nextId = 0;
  return {
    v4: () => `auth-test-${++nextId}`,
  };
});

const PASSWORD = 'DemoPass123!';

beforeEach(() => {
  Cookies.remove('todo-auth', { path: '/' });
  localStorage.removeItem('todo-settings');
  localStorage.removeItem('todo-accounts');
});

afterEach(() => {
  jest.restoreAllMocks();
  Cookies.remove('todo-auth', { path: '/' });
});

function renderApplication(children = <App />) {
  return render(
    <StrictMode>
      <MantineProvider env="test">
        <AuthProvider>
          <SettingsProvider>
            {children}
          </SettingsProvider>
        </AuthProvider>
      </MantineProvider>
    </StrictMode>
  );
}

function seedAdminSession() {
  Cookies.set('todo-auth', demoUsers.admin.token, { path: '/' });
}

async function enterCredentials(user, username, password) {
  const usernameInput = screen.getByRole('textbox', {
    name: /^Username/,
  });
  const passwordInput = screen.getByLabelText(/^Password/);

  await user.clear(usernameInput);
  await user.type(usernameInput, username);
  await user.clear(passwordInput);
  await user.type(passwordInput, password);
}

async function signIn(user, username, password) {
  await enterCredentials(user, username, password);
  await user.click(screen.getByRole('button', {
    name: 'Log in',
    exact: true,
  }));
}

async function signUp(user, username, password, confirmation = password) {
  await user.click(screen.getByRole('button', {
    name: 'Create an account',
    exact: true,
  }));
  await enterCredentials(user, username, password);
  await user.type(
    screen.getByLabelText(/^Confirm Password/),
    confirmation
  );
  await user.click(screen.getByRole('button', {
    name: 'Create account',
    exact: true,
  }));
}

async function addTask(user, text) {
  const input = screen.getByRole('textbox', { name: 'To Do Item' });
  await user.clear(input);
  await user.type(input, text);
  await user.click(screen.getByRole('button', { name: 'Add Item' }));
}

function PermissionProbe() {
  const { can } = useContext(AuthContext);

  return (
    <>
      <output aria-label="Permission results">
        {JSON.stringify({
          read: can('read'),
          partialRead: can('rea'),
        })}
      </output>

      <Auth capability="rea">
        <p>Partial capability content</p>
      </Auth>
    </>
  );
}

describe('Phase 3 authentication behavior', () => {
  test('keeps protected application content out of the logged-out page', () => {
    renderApplication();

    expect(screen.getByRole('textbox', {
      name: /^Username/,
    })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', {
      name: 'To Do Item',
    })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', {
      name: 'Settings',
    })).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.queryByTestId('todo-h1')).not.toBeInTheDocument();
    expect(document.title).toBe('To Do Workspace');
  });

  test.each([
    ['admin', 'WRONG'],
    ['missing_user', PASSWORD],
  ])('rejects invalid credentials for %s', async (username, password) => {
    const user = userEvent.setup();
    renderApplication();

    await signIn(user, username, password);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Incorrect username or password.'
    );
    expect(Cookies.get('todo-auth')).toBeUndefined();
    expect(screen.queryByRole('button', {
      name: 'Log out',
    })).not.toBeInTheDocument();
  });

  test('logs in with a normalized username and restores the cookie on remount', async () => {
    const user = userEvent.setup();
    const application = renderApplication();

    await signIn(user, '  ADMIN  ', 'ADMIN');

    expect(screen.getByText('Administrator')).toBeInTheDocument();
    expect(Cookies.get('todo-auth')).toBe(demoUsers.admin.token);
    expect(screen.queryByRole('textbox', {
      name: /^Username/,
    })).not.toBeInTheDocument();

    application.unmount();
    renderApplication();

    expect(screen.getByText('Administrator')).toBeInTheDocument();
    expect(screen.getByRole('button', {
      name: 'Log out',
    })).toBeInTheDocument();
  });

  test('logout removes access and the cookie, while clearing the form draft', async () => {
    const user = userEvent.setup();
    seedAdminSession();
    const application = renderApplication();

    await addTask(user, 'Retained task');
    await user.clear(screen.getByRole('textbox', {
      name: 'To Do Item',
    }));
    await user.type(screen.getByRole('textbox', {
      name: 'To Do Item',
    }), 'Unsubmitted draft');
    await user.type(screen.getByRole('textbox', {
      name: 'Assigned To',
    }), 'Draft assignee');

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(Cookies.get('todo-auth')).toBeUndefined();
    expect(screen.queryByText('Retained task')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', {
      name: 'To Do Item',
    })).not.toBeInTheDocument();
    expect(document.title).toBe('To Do Workspace');

    await signIn(user, 'admin', 'ADMIN');

    expect(screen.getByText('Retained task')).toBeInTheDocument();
    expect(screen.getByRole('textbox', {
      name: 'To Do Item',
    })).toHaveValue('');
    expect(screen.getByRole('textbox', {
      name: 'Assigned To',
    })).toHaveValue('');

    await user.click(screen.getByRole('button', { name: 'Log out' }));
    application.unmount();
    renderApplication();

    expect(screen.getByRole('textbox', {
      name: /^Username/,
    })).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  test.each([
    ['editor', 'EDITOR', false, true, true],
    ['user', 'USER', false, true, false],
    ['writer', 'WRITER', true, false, false],
  ])(
    'enforces the %s role against existing tasks',
    async (username, password, canCreate, canRead, canUpdate) => {
      const user = userEvent.setup();
      seedAdminSession();
      renderApplication();
      await addTask(user, 'Shared task');

      await user.click(screen.getByRole('button', { name: 'Log out' }));
      await signIn(user, username, password);

      const taskInput = screen.queryByRole('textbox', {
        name: 'To Do Item',
      });

      if (canCreate) {
        expect(taskInput).toBeInTheDocument();
      } else {
        expect(taskInput).not.toBeInTheDocument();
      }

      expect(screen.queryByRole('button', {
        name: 'Delete Shared task',
      })).not.toBeInTheDocument();

      if (canRead) {
        const article = screen.getByRole('article');
        const toggle = within(article).queryByRole('button', {
          name: 'Mark Shared task complete',
        });

        expect(within(article).getByText('Shared task')).toBeInTheDocument();

        if (canUpdate) {
          expect(toggle).toBeInTheDocument();
          await user.click(toggle);
          expect(screen.queryByRole('article')).not.toBeInTheDocument();
          expect(screen.getByRole('heading', {
            name: 'To Do List: 0 items pending',
          })).toBeInTheDocument();
        } else {
          expect(toggle).not.toBeInTheDocument();
          expect(within(article).getByText('Pending')).toBeInTheDocument();
        }
      } else {
        expect(screen.queryByRole('article')).not.toBeInTheDocument();
        expect(screen.queryByText('Shared task')).not.toBeInTheDocument();
        expect(document.title).toBe('To Do Workspace');
      }

      if (canCreate) {
        await addTask(user, 'Writer task');
        await user.click(screen.getByRole('button', { name: 'Log out' }));
        await signIn(user, 'admin', 'ADMIN');

        expect(screen.getByText('Writer task')).toBeInTheDocument();
      }
    }
  );

  test('shows completed status without an update control to a read-only user', async () => {
    const user = userEvent.setup();
    seedAdminSession();
    localStorage.setItem('todo-settings', JSON.stringify({
      itemsPerPage: 3,
      showCompleted: true,
      sortBy: 'difficulty',
    }));
    renderApplication();

    await addTask(user, 'Completed task');
    await user.click(screen.getByRole('button', {
      name: 'Mark Completed task complete',
    }));
    await user.click(screen.getByRole('button', { name: 'Log out' }));
    await signIn(user, 'user', 'USER');

    const article = screen.getByRole('article');
    expect(within(article).getByText('Complete')).toBeInTheDocument();
    expect(within(article).queryByRole('button', {
      name: 'Mark Completed task incomplete',
    })).not.toBeInTheDocument();
    expect(within(article).getByText('Completed task')).toHaveStyle({
      textDecoration: 'line-through',
    });
  });

  test('admin deletion corrects pagination and can empty the list', async () => {
    const user = userEvent.setup();
    seedAdminSession();
    renderApplication();

    for (const text of ['Task A', 'Task B', 'Task C', 'Task D']) {
      await addTask(user, text);
    }

    await user.click(screen.getByRole('button', {
      name: '2',
      exact: true,
    }));
    await user.click(screen.getByRole('button', {
      name: 'Delete Task D',
    }));

    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText('Task D')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', {
      name: '2',
      exact: true,
    })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', {
      name: 'To Do List: 3 items pending',
    })).toBeInTheDocument();

    for (const text of ['Task A', 'Task B', 'Task C']) {
      await user.click(screen.getByRole('button', {
        name: `Delete ${text}`,
      }));
    }

    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByText('No tasks to display')).toBeInTheDocument();
    expect(document.title).toBe('To Do List: 0');
  });

  test('registration saves a hashed account, restores it, and supports later login', async () => {
    const user = userEvent.setup();
    const application = renderApplication();

    await signUp(user, '  LEARNER_1  ', PASSWORD);

    expect(screen.getByText('learner_1')).toBeInTheDocument();
    expect(screen.getByText('No tasks to display')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', {
      name: 'To Do Item',
    })).not.toBeInTheDocument();

    const accounts = JSON.parse(localStorage.getItem('todo-accounts'));
    expect(accounts).toHaveLength(1);
    expect(accounts[0].username).toBe('learner_1');
    expect(accounts[0]).not.toHaveProperty('password');
    expect(accounts[0].passwordHash).not.toBe(PASSWORD);
    expect(Cookies.get('todo-auth')).toBe(accounts[0].token);

    application.unmount();
    renderApplication();

    expect(screen.getByText('learner_1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Log out' }));
    await signIn(user, 'learner_1', 'WrongPass123!');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Incorrect username or password.'
    );

    await signIn(user, 'LEARNER_1', PASSWORD);

    expect(screen.getByText('learner_1')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('rejects mismatched passwords and clears the draft when switching modes', async () => {
    const user = userEvent.setup();
    renderApplication();

    await signUp(user, 'learner_1', PASSWORD, 'DifferentPass123!');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Passwords do not match.'
    );
    expect(localStorage.getItem('todo-accounts')).toBeNull();
    expect(Cookies.get('todo-auth')).toBeUndefined();

    await user.click(screen.getByRole('button', { name: 'Back to login' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^Password/)).toHaveValue('');
    expect(screen.queryByLabelText(/^Confirm Password/)).not.toBeInTheDocument();
  });

  test.each([
    ['admin', 'That username is already taken.'],
    ['bad name', 'Use 3–30 letters, numbers, underscores, or hyphens'],
  ])('displays the registration error for %s', async (username, message) => {
    const user = userEvent.setup();
    renderApplication();

    await signUp(user, username, PASSWORD);

    expect(screen.getByRole('alert')).toHaveTextContent(message);
    expect(Cookies.get('todo-auth')).toBeUndefined();
    expect(localStorage.getItem('todo-accounts')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Back to login' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('reports account storage failure without starting a session', async () => {
    const user = userEvent.setup();
    renderApplication();

    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    await signUp(user, 'learner_1', PASSWORD);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to save this account in this browser.'
    );
    expect(Cookies.get('todo-auth')).toBeUndefined();
    expect(screen.queryByRole('button', {
      name: 'Log out',
    })).not.toBeInTheDocument();
  });

  test.each([
    ['malformed JSON', '{invalid'],
    ['wrong data shape', '{}'],
    ['incomplete accounts', JSON.stringify([
      null,
      {},
      { username: 'learner_1', token: 'local:missing' },
    ])],
  ])('does not restore a session from %s', (description, saved) => {
    localStorage.setItem('todo-accounts', saved);
    Cookies.set('todo-auth', 'local:missing', { path: '/' });
    renderApplication();

    expect(screen.getByRole('textbox', {
      name: /^Username/,
    })).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(description).toBeTruthy();
  });

  test('supplies boolean permission results and requires an exact capability', () => {
    seedAdminSession();
    renderApplication(<PermissionProbe />);

    expect(JSON.parse(
      screen.getByLabelText('Permission results').textContent
    )).toEqual({
      read: true,
      partialRead: false,
    });
    expect(screen.queryByText(
      'Partial capability content'
    )).not.toBeInTheDocument();
  });
});