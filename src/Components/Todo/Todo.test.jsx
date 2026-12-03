import { StrictMode, useContext } from 'react';
import { describe, expect, jest, test } from '@jest/globals';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import App from '../../App';
import SettingsProvider from '../../Context/Settings/Settings';
import { SettingsContext } from '../../Context/Settings/SettingsContext';

jest.mock('uuid', () => {
  let nextId = 0;
  return {
    v4: () => `test-task-${++nextId}`,
  };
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
        {content}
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