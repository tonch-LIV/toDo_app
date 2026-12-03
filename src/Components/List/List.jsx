import { useContext, useState } from 'react';
import { Button, Card, Group, Pagination, Text } from '@mantine/core';
import { SettingsContext } from '../../Context/Settings/SettingsContext';

export default function List({ items, onToggle }) {
  const { showCompleted, itemsPerPage } = useContext(SettingsContext);
  const [page, setPage] = useState(1);

  const visibleItems = items.filter(
    item => showCompleted || !item.complete
  );

  const totalPages = Math.max(
    1,
    Math.ceil(visibleItems.length / itemsPerPage)
  );

  // Keeps selected page valid when the task count decreases.
  if (page > totalPages) {
    setPage(totalPages);
  }

  const startIndex = (page - 1) * itemsPerPage;
  const pageItems = visibleItems.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <>
      {pageItems.map(item => (
        <Card
          component="article"
          key={item.id}
          withBorder
          shadow="sm"
          padding="sm"
          radius="sm"
          mb="sm"
        >
          <Card.Section withBorder inheritPadding py="xs">
            <Group gap="sm">
              <Button
                type="button"
                size="compact-xs"
                radius="xl"
                color={item.complete ? 'gray' : 'green'}
                aria-label={`Mark ${item.text} ${item.complete ? 'incomplete' : 'complete'}`}
                onClick={() => onToggle(item.id)}
              >
                {item.complete ? 'Complete' : 'Pending'}
              </Button>

              <Text size="sm">
                {item.assignee || 'Unassigned'}
              </Text>
            </Group>
          </Card.Section>

          <Text mt="sm">{item.text}</Text>
          <Text size="xs" ta="right" mt="md">
            Difficulty: {item.difficulty}
          </Text>
        </Card>
      ))}
      {totalPages > 1 && (
        <Pagination
          total={totalPages}
          value={page}
          onChange={setPage}
          mt="md"
        />
      )}
    </>
  );
}