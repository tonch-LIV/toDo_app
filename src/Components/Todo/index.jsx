import { useContext, useEffect, useState } from 'react';
import { Box, Grid, Paper, Stack, Text, Title } from '@mantine/core';
import { v4 as uuid } from 'uuid';
import { AuthContext } from '../../Context/Auth/AuthContext';
import Auth from '../Auth/Auth';
import TaskForm from '../TaskForm/TaskForm';
import List from '../List/List';

export default function Todo() {
  const [list, setList] = useState([]);
  const { can } = useContext(AuthContext);
  const canRead = can('read');
  const canCreate = can('create');
  const incomplete = list.filter(item => !item.complete).length;

  function addItem(item) {
    if (!can('create')) {
      return;
    }

    const newItem = {
      ...item,
      id: uuid(),
      complete: false,
    };

    setList(currentList => [...currentList, newItem]);
  }

  function toggleComplete(id) {
    if (!can('update')) {
      return;
    }

    setList(currentList => currentList.map(item => (
      item.id === id
        ? { ...item, complete: !item.complete }
        : item
    )));
  }

  function deleteItem(id) {
    if (!can('delete')) {
      return;
    }

    setList(currentList => currentList.filter(item => item.id !== id));
  }

  useEffect(() => {
    document.title = canRead
      ? `To Do List: ${incomplete}`
      : 'To Do Workspace';
  }, [canRead, incomplete]);

  return (
    <Auth>
      <Stack gap="lg">
        <Box component="header" data-testid="todo-header">
          <Text size="sm" fw={600} c="indigo">
            YOUR WORKSPACE
          </Text>

          <Title order={1} size="h2" mt="xs" data-testid="todo-h1">
            {canRead
              ? `To Do List: ${incomplete} items pending`
              : 'Your workspace'}
          </Title>

          <Text c="dimmed" mt="xs">
            Keep work moving, one task at a time.
          </Text>
        </Box>

        <Grid gap="lg">
          <Auth capability="create">
            <Grid.Col span={{ base: 12, sm: canRead ? 4 : 12 }}>
              <Paper withBorder radius="lg" shadow="xs" p="lg">
                <TaskForm onAdd={addItem} />
              </Paper>
            </Grid.Col>
          </Auth>

          {canRead && (
            <Grid.Col span={{ base: 12, sm: canCreate ? 8 : 12 }}>
              <List
                items={list}
                onToggle={toggleComplete}
                onDelete={deleteItem}
              />
            </Grid.Col>
          )}
        </Grid>
      </Stack>
    </Auth>
  );
}