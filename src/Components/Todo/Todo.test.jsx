import { StrictMode, useContext } from 'react';
import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import App from '../../App';
import SettingsProvider from '../../Context/Settings/Settings';
import { SettingsContext } from '../../Context/Settings/SettingsContext';
import Cookies from 'js-cookie';
import AuthProvider from '../../Context/Auth/Auth';
import { demoUsers } from '../../Context/Auth/demoUsers';

jest.mock('uuid', () => {
  let nextId = 0;
  return {
    v4: () => `test-task-${++nextId}`,
  };
});

beforeEach(() => {
  localStorage.removeItem('todo-settings');
  Cookies.set('todo-auth', demoUsers.admin.token, { path: '/' });
});

function renderApplication(settings) {
  const content = settings ? (
    <SettingsContext.Provider value={settings}>
      <App />
    </SettingsContext.Provider>
  ) : (
    <SettingsProvider>
      <App />
    </SettingsProvider>
  );

  return render(
    <StrictMode>
      <MantineProvider env="test">
        <AuthProvider>
          {content}
        </AuthProvider>
      </MantineProvider>
    </StrictMode>
  );
}

async function addTask(user, text) {
  const input = screen.getByRole('textbox', { name: 'To Do Item' });
  await user.clear(input);
  await user.type(input, text);
  await user.click(screen.getByRole('button', { name: 'Add Item' }));
}

async function enterItemsPerPage(user, count) {
  const input = screen.getByLabelText('Items Per Page');
  await user.clear(input);
  await user.type(input, String(count));
}

function SettingsProbe() {
  const settings = useContext(SettingsContext);
  return (
    <output data-testid="settings">
      {JSON.stringify(settings)}
    </output>
  );
}

describe('Phase 1 todo behavior', () => {
  test('provides the required defaults to a nested consumer', () => {
    render(
      <SettingsProvider>
        <SettingsProbe />
      </SettingsProvider>
    );

    const settings = JSON.parse(
      screen.getByTestId('settings').textContent
    );

    expect(settings).toEqual({
      itemsPerPage: 3,
      showCompleted: false,
      sortBy: 'difficulty',
    });
  });

  test('starts with zero pending tasks in the heading and tab title', () => {
    renderApplication();

    expect(screen.getByRole('heading', {
      name: 'To Do List: 0 items pending',
    })).toBeInTheDocument();
    expect(document.title).toBe('To Do List: 0');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  test('preserves numeric-looking text and the default difficulty', async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.type(
      screen.getByRole('textbox', { name: 'Assigned To' }),
      '007'
    );
    await addTask(user, '401 lab');

    const task = within(screen.getByRole('article'));
    expect(task.getByText('401 lab')).toBeInTheDocument();
    expect(task.getByText('007')).toBeInTheDocument();
    expect(task.getByText('Difficulty: 4')).toBeInTheDocument();
    expect(document.title).toBe('To Do List: 1');
  });

  test('uses difficulty selected with the keyboard', async () => {
    const user = userEvent.setup();
    renderApplication();

    await user.click(
      screen.getByRole('textbox', { name: 'Assigned To' })
    );
    await user.tab();

    expect(screen.getByRole('slider', {
      name: 'Difficulty',
    })).toHaveFocus();

    await user.keyboard('{ArrowLeft}');
    await addTask(user, 'Keyboard task');

    expect(within(screen.getByRole('article')).getByText(
      'Difficulty: 3'
    )).toBeInTheDocument();
  });

  test('hides a completed task and updates both pending counts', async () => {
    const user = userEvent.setup();
    renderApplication();
    await addTask(user, 'Laundry');

    await user.click(screen.getByRole('button', {
      name: 'Mark Laundry complete',
    }));

    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', {
      name: 'To Do List: 0 items pending',
    })).toBeInTheDocument();
    expect(document.title).toBe('To Do List: 0');
  });

  test('paginates and returns to an existing page when the last page disappears', async () => {
    const user = userEvent.setup();
    renderApplication();

    for (const name of ['Task A', 'Task B', 'Task C', 'Task D']) {
      await addTask(user, name);
    }

    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText('Task D')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', {
      name: 'To Do List: 4 items pending',
    })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2' }));

    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByText('Task D')).toBeInTheDocument();

    await user.click(screen.getByRole('button', {
      name: 'Mark Task D complete',
    }));

    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByRole('button', {
      name: '2',
    })).not.toBeInTheDocument();
    expect(document.title).toBe('To Do List: 3');

    await addTask(user, 'Task E');

    expect(screen.getByText('Task A')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Task E')).toBeInTheDocument();
  });

  test('consumes alternate context values for page size and completed visibility', async () => {
    const user = userEvent.setup();
    renderApplication({
      itemsPerPage: 2,
      showCompleted: true,
      sortBy: 'difficulty',
    });

    for (const name of ['Task A', 'Task B', 'Task C']) {
      await addTask(user, name);
    }

    expect(screen.getAllByRole('article')).toHaveLength(2);

    await user.click(screen.getByRole('button', {
      name: 'Mark Task A complete',
    }));

    expect(screen.getByText('Task A')).toBeInTheDocument();
    expect(screen.getByRole('heading', {
      name: 'To Do List: 2 items pending',
    })).toBeInTheDocument();

    await user.click(screen.getByRole('button', {
      name: 'Mark Task A incomplete',
    }));

    expect(screen.getByRole('heading', {
      name: 'To Do List: 3 items pending',
    })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Task C')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });
});

describe('Phase 2 settings behavior', () => {
  test('applies preferences on submit, saves them, and preserves tasks between views', async () => {
    const user = userEvent.setup();
    renderApplication();

    for (const name of ['Task A', 'Task B', 'Task C']) {
      await addTask(user, name);
    }

    await user.click(screen.getByRole('button', {
      name: 'Mark Task A complete',
    }));
    await user.click(screen.getByRole('link', { name: 'Settings' }));

    expect(screen.getByLabelText('Sort Keyword')).toHaveProperty(
      'readOnly',
      true
    );

    await enterItemsPerPage(user, 2);
    await user.click(screen.getByLabelText('Show Completed ToDos'));

    // Editing the draft must not apply or persist it yet.
    expect(screen.getByText('Items Per Page: 3')).toBeInTheDocument();
    expect(screen.getByText(
      'Show Completed ToDos: No'
    )).toBeInTheDocument();
    expect(localStorage.getItem('todo-settings')).toBeNull();

    await user.click(screen.getByRole('button', {
      name: 'Show New Settings',
    }));

    expect(screen.getByText('Items Per Page: 2')).toBeInTheDocument();
    expect(screen.getByText(
      'Show Completed ToDos: Yes'
    )).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('todo-settings'))).toEqual({
      itemsPerPage: 2,
      showCompleted: true,
      sortBy: 'difficulty',
    });

    await user.click(screen.getByRole('link', { name: 'Home' }));

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('button', {
      name: 'Mark Task A incomplete',
    })).toBeInTheDocument();
    expect(screen.getByRole('heading', {
      name: 'To Do List: 2 items pending',
    })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Task C')).toBeInTheDocument();

    // Turn completed-item visibility off through the real editor.
    await user.click(screen.getByRole('link', { name: 'Settings' }));
    await user.click(screen.getByLabelText('Show Completed ToDos'));
    await user.click(screen.getByRole('button', {
      name: 'Show New Settings',
    }));
    await user.click(screen.getByRole('link', { name: 'Home' }));

    expect(screen.queryByText('Task A')).not.toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(JSON.parse(
      localStorage.getItem('todo-settings')
    ).showCompleted).toBe(false);
  });

  test('loads saved preferences on startup and applies them to the list', async () => {
    localStorage.setItem('todo-settings', JSON.stringify({
      itemsPerPage: 1,
      showCompleted: true,
      sortBy: 'difficulty',
    }));

    const user = userEvent.setup();
    renderApplication();
    await user.click(screen.getByRole('link', { name: 'Settings' }));

    expect(screen.getByLabelText('Items Per Page')).toHaveDisplayValue('1');
    expect(screen.getByLabelText('Show Completed ToDos')).toBeChecked();
    expect(screen.getByText('Items Per Page: 1')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Home' }));
    await addTask(user, 'Saved A');
    await addTask(user, 'Saved B');

    expect(screen.getAllByRole('article')).toHaveLength(1);
    await user.click(screen.getByRole('button', {
      name: 'Mark Saved A complete',
    }));
    expect(screen.getByRole('button', {
      name: 'Mark Saved A incomplete',
    })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Saved B')).toBeInTheDocument();
  });

  test('disables saving when the item count is empty', async () => {
    const user = userEvent.setup();
    renderApplication();
    await user.click(screen.getByRole('link', { name: 'Settings' }));

    await user.clear(screen.getByLabelText('Items Per Page'));

    expect(screen.getByRole('button', {
      name: 'Show New Settings',
    })).toBeDisabled();
    expect(screen.getByText(
      'Enter a whole number of at least 1.'
    )).toBeInTheDocument();
    expect(screen.getByText('Items Per Page: 3')).toBeInTheDocument();
    expect(localStorage.getItem('todo-settings')).toBeNull();
  });

  test('keeps pagination valid when a new page size removes the selected page', async () => {
    const user = userEvent.setup();
    renderApplication();

    for (const name of ['Task A', 'Task B', 'Task C', 'Task D']) {
      await addTask(user, name);
    }

    await user.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Task D')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Settings' }));
    await enterItemsPerPage(user, 4);
    await user.click(screen.getByRole('button', {
      name: 'Show New Settings',
    }));
    await user.click(screen.getByRole('link', { name: 'Home' }));

    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.queryByRole('button', {
      name: '2',
    })).not.toBeInTheDocument();
  });

  test.each([
    ['malformed JSON', '{invalid'],
    ['missing preferences', JSON.stringify({})],
    ['a zero page size', JSON.stringify({
      itemsPerPage: 0,
      showCompleted: true,
      sortBy: 'difficulty',
    })],
  ])('uses defaults for %s', async (_caseName, stored) => {
    localStorage.setItem('todo-settings', stored);

    const user = userEvent.setup();
    renderApplication();
    await user.click(screen.getByRole('link', { name: 'Settings' }));

    expect(screen.getByLabelText('Items Per Page')).toHaveDisplayValue('3');
    expect(screen.getByLabelText('Show Completed ToDos')).not.toBeChecked();
    expect(screen.getByLabelText('Sort Keyword')).toHaveDisplayValue(
      'difficulty'
    );
  });
});