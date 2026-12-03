import { useContext, useState } from 'react';
import {
  Badge, Button, Card, Group, Pagination, Paper, Text,
} from '@mantine/core';
import { SettingsContext } from '../../Context/Settings/SettingsContext';
import { AuthContext } from '../../Context/Auth/AuthContext';
import Auth from '../Auth/Auth';

export default function List({ items, onToggle, onDelete }) {
  const { showCompleted, itemsPerPage } = useContext(SettingsContext);
  const { can } = useContext(AuthContext);
  const [page, setPage] = useState(1);
  const canUpdate = can('update');

  const visibleItems = items.filter(
    item => showCompleted || !item.complete
  );

  const totalPages = Math.max(
    1,
    Math.ceil(visibleItems.length / itemsPerPage)
  );

  // Keep the selected page valid after filtering or deletion.
  if (page > totalPages) {
    setPage(totalPages);
  }

  const startIndex = (page - 1) * itemsPerPage;
  const pageItems = visibleItems.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <Auth capability="read">
      {pageItems.length === 0 && (
        <Paper withBorder radius="lg" p="xl">
          <Text fw={600}>No tasks to display</Text>
          <Text size="sm" c="dimmed" mt="xs">
            Tasks matching your display preferences will appear here.
          </Text>
        </Paper>
      )}

      {pageItems.map(item => (
        <Card
          component="article"
          key={item.id}
          withBorder
          shadow="xs"
          padding="lg"
          radius="lg"
          mb="md"
        >
          <Group justify="space-between" align="flex-start">
            <Group gap="sm">
              <Auth capability="update">
                <Button
                  type="button"
                  size="compact-xs"
                  radius="xl"
                  variant="light"
                  color={item.complete ? 'teal' : 'indigo'}
                  aria-label={`Mark ${item.text} ${item.complete ? 'incomplete' : 'complete'}`}
                  onClick={() => onToggle(item.id)}
                >
                  {item.complete ? 'Complete' : 'Pending'}
                </Button>
              </Auth>

              {!canUpdate && (
                <Badge
                  variant="light"
                  color={item.complete ? 'teal' : 'indigo'}
                >
                  {item.complete ? 'Complete' : 'Pending'}
                </Badge>
              )}

              <Text size="sm" c="dimmed">
                {item.assignee || 'Unassigned'}
              </Text>
            </Group>

            <Auth capability="delete">
              <Button
                type="button"
                variant="subtle"
                color="red"
                size="compact-sm"
                aria-label={`Delete ${item.text}`}
                onClick={() => onDelete(item.id)}
              >
                Delete
              </Button>
            </Auth>
          </Group>

          <Text
            fw={600}
            mt="md"
            style={{
              textDecoration: item.complete ? 'line-through' : undefined,
            }}
          >
            {item.text}
          </Text>

          <Text size="xs" c="dimmed" ta="right" mt="md">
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
    </Auth>
  );
}