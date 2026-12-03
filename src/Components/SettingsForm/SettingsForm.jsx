import { useContext, useState } from 'react';
import {
  Box, Button, Card, Grid, NumberInput, Stack, Switch, Text,
  TextInput, Title,
} from '@mantine/core';
import { SettingsContext } from '../../Context/Settings/SettingsContext';

export default function SettingsForm() {
  const {
    itemsPerPage,
    showCompleted,
    sortBy,
    saveSettings,
  } = useContext(SettingsContext);

  const [draftItemsPerPage, setDraftItemsPerPage] = useState(itemsPerPage);
  const [draftShowCompleted, setDraftShowCompleted] = useState(showCompleted);

  const validPageSize = Number.isInteger(draftItemsPerPage)
    && draftItemsPerPage > 0;

  function handleSubmit(event) {
    event.preventDefault();
    if (!validPageSize) return;

    saveSettings({
      itemsPerPage: draftItemsPerPage,
      showCompleted: draftShowCompleted,
    });
  }

  return (
    <>
      <Box bg="dark.7" c="white" p="md" mb="lg">
        <Title order={1} size="h3">
          Manage Settings
        </Title>
      </Box>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <Card
            component="form"
            onSubmit={handleSubmit}
            withBorder
            padding="lg"
          >
            <Stack gap="md">
              <Title order={2} size="h4">
                Update Settings
              </Title>

              <Switch
                label="Show Completed ToDos"
                checked={draftShowCompleted}
                onChange={event => {
                  setDraftShowCompleted(event.currentTarget.checked);
                }}
              />

              <NumberInput
                label="Items Per Page"
                value={draftItemsPerPage}
                onChange={setDraftItemsPerPage}
                min={1}
                allowDecimal={false}
                allowNegative={false}
                error={
                  validPageSize
                    ? undefined
                    : 'Enter a whole number of at least 1.'
                }
              />

              <TextInput
                label="Sort Keyword"
                value={sortBy}
                readOnly
              />

              <Button
                type="submit"
                disabled={!validPageSize}
                style={{ alignSelf: 'flex-start' }}
              >
                Show New Settings
              </Button>
            </Stack>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6 }}>
          <Card withBorder padding="lg">
            <Stack gap="md">
              <Title order={2} size="h4">
                Updated Settings
              </Title>
              <Text>
                Show Completed ToDos: {showCompleted ? 'Yes' : 'No'}
              </Text>
              <Text>Items Per Page: {itemsPerPage}</Text>
              <Text>Sort Keyword: {sortBy}</Text>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </>
  );
}