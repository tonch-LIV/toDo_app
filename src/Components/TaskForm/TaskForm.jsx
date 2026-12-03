import {
  Button, Slider, Stack, Text, TextInput, Title,
} from '@mantine/core';
import useForm from '../../hooks/form';

const DEFAULT_VALUES = {
  difficulty: 4,
};

export default function TaskForm({ onAdd }) {
  const { handleChange, handleSubmit } = useForm(onAdd, DEFAULT_VALUES);

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        <Title order={2} size="h4">
          Add To Do Item
        </Title>

        <TextInput
          label="To Do Item"
          name="text"
          placeholder="What needs to get done?"
          onChange={handleChange}
          required
        />

        <TextInput
          label="Assigned To"
          name="assignee"
          placeholder="Assignee name"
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
            defaultValue={DEFAULT_VALUES.difficulty}
            onChange={handleChange}
          />
        </div>

        <Button type="submit" fullWidth>
          Add Item
        </Button>
      </Stack>
    </form>
  );
}