import { useEffect, useState } from 'react';
import {
  Box, Button, Grid, Paper, Slider, Stack, Text, TextInput, Title,
} from '@mantine/core';
import useForm from '../../hooks/form';
import List from '../List/List';

import { v4 as uuid } from 'uuid';

const Todo = () => {

  const [defaultValues] = useState({
    difficulty: 4,
  });
  const [list, setList] = useState([]);
  const incomplete = list.filter(item => !item.complete).length;
  const { handleChange, handleSubmit } = useForm(addItem, defaultValues);

  function addItem(item) {
    const newItem = {
      ...item,
      id: uuid(),
      complete: false,
    };

    setList(currentList => [...currentList, newItem]);
  }

  function toggleComplete(id) {
    setList(currentList => currentList.map(item => (
      item.id === id
        ? { ...item, complete: !item.complete }
        : item
    )));
  }

  useEffect(() => {
    document.title = `To Do List: ${incomplete}`;
  }, [incomplete]);  

  return (
    <>
      <Box
        component="header"
        bg="dark.7"
        c="white"
        p="md"
        mb="lg"
        data-testid="todo-header"
      >
        <Title order={1} size="h3" data-testid="todo-h1">
          To Do List: {incomplete} items pending
        </Title>
      </Box>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, sm: 4 }}>
          <Paper withBorder p="sm" radius="sm">
            <form onSubmit={handleSubmit}>
              <Stack gap="md">
                <Title order={2} size="h4">
                  Add To Do Item
                </Title>

                <TextInput
                  label="To Do Item"
                  name="text"
                  placeholder="Item Details"
                  onChange={handleChange}
                  required
                />

                <TextInput
                  label="Assigned To"
                  name="assignee"
                  placeholder="Assignee Name"
                  onChange={handleChange}
                />

                <div>
                  <Text size="sm" fw={500} mb="xs">
                    Difficulty
                  </Text>
                  <Slider
                    thumbLabel="Difficulty"
                    name="difficulty"
                    min={1}
                    max={5}
                    step={1}
                    defaultValue={defaultValues.difficulty}
                    onChange={handleChange}
                  />
                </div>

                <Button type="submit" style={{ alignSelf: 'flex-start' }}>
                  Add Item
                </Button>
              </Stack>
            </form>
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 8 }}>
          <List items={list} onToggle={toggleComplete} />
        </Grid.Col>
      </Grid>
    </>
  );
};

export default Todo;
